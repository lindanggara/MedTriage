import argparse
import json
import random
import re
from pathlib import Path
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, Dataset
from transformers import AutoModelForSequenceClassification, AutoTokenizer, get_linear_schedule_with_warmup


def set_seed(seed: int = 42) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def load_lexicon_pairs(lex_path: Path) -> list[tuple[str, str]]:
    if not lex_path.exists():
        return []
    try:
        doc = json.loads(lex_path.read_text(encoding="utf-8"))
    except Exception:
        return []
    pairs: dict[str, str] = {}
    for _, mapping in (doc.get("categories") or {}).items():
        if isinstance(mapping, dict):
            for src, dst in mapping.items():
                s_src = re.sub(r"\s+", " ", str(src).strip().lower())
                s_dst = re.sub(r"\s+", " ", str(dst).strip())
                if s_src and s_dst:
                    pairs[s_src] = s_dst
    return sorted(pairs.items(), key=lambda item: len(item[0]), reverse=True)


def preprocess_text(text: str, lex_pairs: list[tuple[str, str]] | None = None) -> str:
    s = str(text).lower()
    s = re.sub(r"http\S+|www\.\S+", " ", s)
    s = re.sub(r"[,.;:!?/()\[\]{}]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    if lex_pairs:
        for src_p, dst_p in lex_pairs:
            pat = re.compile(r"(?<!\w)" + re.escape(src_p) + r"(?!\w)")
            s = pat.sub(f" {dst_p} ", s)
    s = re.sub(r"[^a-z0-9\s\-]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    dedup = []
    for tok in s.split():
        if not dedup or dedup[-1].lower() != tok.lower():
            dedup.append(tok)
    return " ".join(dedup)


def resolve_backbone(model_type: str, explicit_path: str) -> str:
    if explicit_path and Path(explicit_path).exists():
        return explicit_path
    if model_type.lower() == "indobert":
        for cand in ["indobenchmark/indobert-base-p1", "indolem/indobert-base-uncased"]:
            try:
                AutoTokenizer.from_pretrained(cand)
                return cand
            except Exception:
                continue
    return explicit_path or "distilbert-base-uncased"


class SymptomDataset(Dataset):
    def __init__(self, texts, labels, tokenizer, max_len=128):
        self.encodings = tokenizer(
            list(texts),
            truncation=True,
            padding=True,
            max_length=max_len,
        )
        self.labels = list(labels)

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, idx):
        item = {k: torch.tensor(v[idx], dtype=torch.long) for k, v in self.encodings.items()}
        item["labels"] = torch.tensor(self.labels[idx], dtype=torch.long)
        return item


def eval_predictions(model, loader, device):
    model.eval()
    preds, trues = [], []
    with torch.no_grad():
        for batch in loader:
            inputs = {k: v.to(device) for k, v in batch.items() if k != "labels"}
            logits = model(**inputs).logits
            preds.extend(torch.argmax(logits, dim=-1).cpu().numpy().tolist())
            trues.extend(batch["labels"].numpy().tolist())
    return np.array(trues), np.array(preds)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", default=r"D:\Remed\Symptom2Disease.csv")
    parser.add_argument("--lexicon", default=r"D:\Remed\lexicon_id_en.json")
    parser.add_argument("--model-type", default="distilbert", choices=["distilbert", "indobert"])
    parser.add_argument("--model-name", default=r"D:\Remed\outputs_selvia_distilbert\saved_distilbert")
    parser.add_argument("--out-dir", default=r"D:\Remed\outputs_retrained_v2\saved_model")
    parser.add_argument("--epochs", type=int, default=4)
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--lr", type=float, default=3e-5)
    parser.add_argument("--max-len", type=int, default=128)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--recall-boost", type=float, default=1.35)
    parser.add_argument("--apply-lexicon", action="store_true", help="Terapkan normalisasi kamus saat training")
    args = parser.parse_args()

    set_seed(args.seed)
    df = pd.read_csv(args.data)
    text_col = "text" if "text" in df.columns else df.columns[-1]
    label_col = "label" if "label" in df.columns else "disease"

    df = df[[text_col, label_col]].dropna().drop_duplicates(subset=[text_col]).reset_index(drop=True)
    lex_pairs = load_lexicon_pairs(Path(args.lexicon)) if args.apply_lexicon else None
    df["proc_text"] = df[text_col].apply(lambda t: preprocess_text(t, lex_pairs))
    df = df[df["proc_text"].str.len() > 0].reset_index(drop=True)

    labels_sorted = sorted(df[label_col].unique())
    label2id = {lbl: idx for idx, lbl in enumerate(labels_sorted)}
    id2label = {idx: lbl for lbl, idx in label2id.items()}
    y = df[label_col].map(label2id).values

    # Split 70/15/15 bila tiap kelas cukup untuk stratifikasi ganda; jika kecil, fallback 80/20
    min_class_count = int(pd.Series(y).value_counts().min())
    if min_class_count >= 4:
        tr_idx, tmp_idx = train_test_split(
            np.arange(len(df)), test_size=0.30, stratify=y, random_state=args.seed
        )
        y_tmp = y[tmp_idx]
        if int(pd.Series(y_tmp).value_counts().min()) >= 2:
            val_rel, test_rel = train_test_split(
                np.arange(len(tmp_idx)), test_size=0.50, stratify=y_tmp, random_state=args.seed
            )
            val_idx = tmp_idx[val_rel]
            test_idx = tmp_idx[test_rel]
            split_mode = "stratified_70_15_15"
        else:
            val_idx = tmp_idx
            test_idx = tmp_idx
            split_mode = "stratified_70_30_shared_eval"
    else:
        tr_idx, val_idx = train_test_split(
            np.arange(len(df)), test_size=0.20, stratify=y, random_state=args.seed
        )
        test_idx = val_idx
        split_mode = "stratified_80_20_fallback"

    texts_arr = df["proc_text"].values
    low_recall_targets = {"Psoriasis", "peptic ulcer disease", "drug reaction", "diabetes", "Dengue", "Typhoid"}
    class_weights = np.ones(len(labels_sorted), dtype=np.float32)
    for lbl, idx in label2id.items():
        if lbl in low_recall_targets:
            class_weights[idx] = args.recall_boost

    backbone = resolve_backbone(args.model_type, args.model_name)
    tokenizer = AutoTokenizer.from_pretrained(backbone)
    model = AutoModelForSequenceClassification.from_pretrained(
        backbone,
        num_labels=len(labels_sorted),
        id2label=id2label,
        label2id=label2id,
        ignore_mismatched_sizes=True,
    )

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)

    train_loader = DataLoader(
        SymptomDataset(texts_arr[tr_idx], y[tr_idx], tokenizer, args.max_len),
        batch_size=args.batch_size,
        shuffle=True,
    )
    val_loader = DataLoader(
        SymptomDataset(texts_arr[val_idx], y[val_idx], tokenizer, args.max_len),
        batch_size=args.batch_size,
        shuffle=False,
    )
    test_loader = DataLoader(
        SymptomDataset(texts_arr[test_idx], y[test_idx], tokenizer, args.max_len),
        batch_size=args.batch_size,
        shuffle=False,
    )

    criterion = nn.CrossEntropyLoss(weight=torch.tensor(class_weights, device=device))
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.01)
    total_steps = max(1, len(train_loader) * args.epochs)
    scheduler = get_linear_schedule_with_warmup(
        optimizer, num_warmup_steps=int(0.1 * total_steps), num_training_steps=total_steps
    )

    best_score = -1.0
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    for epoch in range(1, args.epochs + 1):
        model.train()
        total_loss = 0.0
        for batch in train_loader:
            optimizer.zero_grad()
            inputs = {k: v.to(device) for k, v in batch.items() if k != "labels"}
            targets = batch["labels"].to(device)
            logits = model(**inputs).logits
            loss = criterion(logits, targets)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            scheduler.step()
            total_loss += float(loss.item())

        v_true, v_pred = eval_predictions(model, val_loader, device)
        v_rec = recall_score(v_true, v_pred, average="macro", zero_division=0)
        v_f1 = f1_score(v_true, v_pred, average="macro", zero_division=0)
        composite = 0.5 * v_rec + 0.5 * v_f1
        print(f"Epoch {epoch}/{args.epochs} | Loss: {total_loss/max(1,len(train_loader)):.4f} | Val Macro Rec: {v_rec:.4f} | Val Macro F1: {v_f1:.4f}")
        if composite > best_score:
            best_score = composite
            model.save_pretrained(str(out_dir))
            tokenizer.save_pretrained(str(out_dir))

    best_model = AutoModelForSequenceClassification.from_pretrained(str(out_dir)).to(device)
    t_true, t_pred = eval_predictions(best_model, test_loader, device)
    per_rec = recall_score(t_true, t_pred, average=None, labels=list(range(len(labels_sorted))), zero_division=0)
    per_prec = precision_score(t_true, t_pred, average=None, labels=list(range(len(labels_sorted))), zero_division=0)
    per_f1 = f1_score(t_true, t_pred, average=None, labels=list(range(len(labels_sorted))), zero_division=0)

    metrics_out = {
        "backbone": backbone,
        "model_type": args.model_type,
        "split_mode": split_mode,
        "seed": args.seed,
        "apply_lexicon": bool(args.apply_lexicon),
        "dataset_rows": int(len(df)),
        "train_rows": int(len(tr_idx)),
        "val_rows": int(len(val_idx)),
        "test_rows": int(len(test_idx)),
        "accuracy": round(float(accuracy_score(t_true, t_pred)), 4),
        "macro_precision": round(float(np.mean(per_prec)), 4),
        "macro_recall": round(float(np.mean(per_rec)), 4),
        "macro_f1": round(float(np.mean(per_f1)), 4),
        "per_class": {
            id2label[i]: {
                "precision": round(float(per_prec[i]), 4),
                "recall": round(float(per_rec[i]), 4),
                "f1": round(float(per_f1[i]), 4),
                "support": int(np.sum(t_true == i)),
            }
            for i in range(len(labels_sorted))
        },
    }
    (out_dir / "retrain_metrics.json").write_text(json.dumps(metrics_out, indent=2), encoding="utf-8")
    print(f"Selesai ({split_mode}). Metrik tersimpan di: {out_dir / 'retrain_metrics.json'}")


if __name__ == "__main__":
    main()