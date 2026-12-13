import json
import re
from pathlib import Path
import pandas as pd
import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

BASE_DIR = Path(r"D:\Remed")
EVAL_JSON = BASE_DIR / r"medtriage-dashboard\public\model_eval.json"
LEX_JSON = BASE_DIR / r"lexicon_id_en.json"
MODEL_DIR = BASE_DIR / r"outputs_retrained_v2\saved_model"
batch_csv = BASE_DIR / r"uji_batch_id_24kelas.csv"
OUT_REPORT_JSON = BASE_DIR / r"xai_faithfulness_report.json"
OUT_RECALL_CSV = BASE_DIR / r"recall_audit_24kelas.csv"


def load_lexicon_pairs(lex_path: Path) -> list[tuple[str, str]]:
    if not lex_path.exists():
        return []
    doc = json.loads(lex_path.read_text(encoding="utf-8"))
    cats = doc.get("categories") or {}
    pairs: dict[str, str] = {}
    for _, mapping in cats.items():
        if isinstance(mapping, dict):
            for k, v in mapping.items():
                k_clean = re.sub(r"\s+", " ", str(k).strip().lower())
                v_clean = re.sub(r"\s+", " ", str(v).strip())
                if k_clean and v_clean:
                    pairs[k_clean] = v_clean
    return sorted(pairs.items(), key=lambda item: len(item[0]), reverse=True)


def normalize_text_clean(text: str, pairs: list[tuple[str, str]]) -> str:
    s = str(text).lower()
    s = re.sub(r"http\S+|www\.\S+", " ", s)
    s = re.sub(r"[,.;:!?/()\[\]{}]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()

    for src_phrase, dst_phrase in pairs:
        pattern = re.compile(r"(?<!\w)" + re.escape(src_phrase) + r"(?!\w)")
        s = pattern.sub(f" {dst_phrase} ", s)

    s = re.sub(r"[^a-z0-9\s\-]", " ", s)
    s = re.sub(r"([a-z])([A-Z])", r"\1 \2", s)
    s = re.sub(r"\s+", " ", s).strip()

    tokens = s.split()
    dedup_tokens: list[str] = []
    for tok in tokens:
        if not dedup_tokens or dedup_tokens[-1].lower() != tok.lower():
            dedup_tokens.append(tok)
    return " ".join(dedup_tokens)


def audit_recall_from_eval(eval_path: Path, out_csv: Path) -> list[dict]:
    if not eval_path.exists():
        return []
    data = json.loads(eval_path.read_text(encoding="utf-8"))
    per_class = data.get("per_class") or {}
    rows = []
    for cls_name, metrics in per_class.items():
        rows.append({
            "class_name": cls_name,
            "recall": float(metrics.get("recall", 0.0)),
            "precision": float(metrics.get("precision", 0.0)),
            "f1": float(metrics.get("f1", 0.0)),
            "support": int(metrics.get("support", 0)),
        })
    rows.sort(key=lambda r: (r["recall"], r["f1"], r["class_name"]))
    pd.DataFrame(rows).to_csv(out_csv, index=False, encoding="utf-8")
    return rows


@torch.no_grad()
def predict_probs(model, tokenizer, texts: list[str], device: torch.device, max_len: int = 128) -> torch.Tensor:
    enc = tokenizer(
        texts,
        padding=True,
        truncation=True,
        max_length=max_len,
        return_tensors="pt",
    ).to(device)
    logits = model(**enc).logits
    return torch.softmax(logits, dim=-1).cpu()


def compute_faithfulness_samples(
    model,
    tokenizer,
    id2label: dict[int, str],
    samples: list[dict],
    pairs: list[tuple[str, str]],
    device: torch.device,
    top_k: int = 2,
) -> list[dict]:
    xai_results = []
    for item in samples:
        raw_text = item["text"]
        true_label = item.get("label")
        norm_text = normalize_text_clean(raw_text, pairs) or str(raw_text).strip()
        words = norm_text.split()

        base_probs = predict_probs(model, tokenizer, [norm_text], device)[0]
        pred_idx = int(torch.argmax(base_probs).item())
        pred_label = id2label.get(pred_idx, str(pred_idx))
        base_conf = float(base_probs[pred_idx].item())

        attributions = []
        if len(words) > 1:
            ablated_texts = [
                " ".join(w for j, w in enumerate(words) if j != i) or "[UNK]"
                for i in range(len(words))
            ]
            abl_probs = predict_probs(model, tokenizer, ablated_texts, device)
            for i, w in enumerate(words):
                drop_val = float(base_conf - abl_probs[i, pred_idx].item())
                attributions.append({"token": w, "attribution_drop": round(drop_val, 4)})

            attributions.sort(key=lambda x: x["attribution_drop"], reverse=True)
            top_indices = {
                words.index(a["token"]) for a in attributions[:top_k] if a["token"] in words
            }
            without_top = " ".join(w for j, w in enumerate(words) if j not in top_indices) or "[UNK]"
            only_top = " ".join(w for j, w in enumerate(words) if j in top_indices) or "[UNK]"

            both_probs = predict_probs(model, tokenizer, [without_top, only_top], device)
            comprehensiveness = float(base_conf - both_probs[0, pred_idx].item())
            sufficiency = float(both_probs[1, pred_idx].item())
        else:
            comprehensiveness = 0.0
            sufficiency = base_conf

        xai_results.append({
            "true_label": true_label,
            "predicted_label": pred_label,
            "match": (str(true_label).strip().lower() == pred_label.lower()) if true_label is not None else None,
            "confidence": round(base_conf, 4),
            "normalized_text": norm_text,
            "comprehensiveness": round(comprehensiveness, 4),
            "sufficiency": round(sufficiency, 4),
            "top_tokens": attributions[: min(5, len(attributions))],
        })
    return xai_results


def resolve_model_dir(explicit_dir: str | None) -> Path:
    if explicit_dir:
        return Path(explicit_dir)
    candidates = [
        BASE_DIR / r"outputs_retrained_v2\saved_model",
        BASE_DIR / r"_archive\legacy_experiments\outputs_selvia_distilbert\saved_distilbert",
        BASE_DIR / r"outputs_retrained_v2\saved_model",
    ]
    for cand in candidates:
        if cand.exists():
            return cand
    return candidates[0]


def main():
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", default=None, help="Path folder model HuggingFace")
    parser.add_argument("--batch-csv", default=str(batch_csv), help="Path file CSV batch uji")
    args = parser.parse_args()

    model_dir = resolve_model_dir(args.model_dir)
    batch_csv_path = Path(args.batch_csv)

    recall_rows = audit_recall_from_eval(EVAL_JSON, OUT_RECALL_CSV)
    print("=== 8 KELAS DENGAN RECALL TERENDAH (VALIDASI) ===")
    for r in recall_rows[:8]:
        print(
            f"- {r['class_name']:<32} | Recall: {r['recall']:.2f} | "
            f"Precision: {r['precision']:.2f} | F1: {r['f1']:.2f} (n={r['support']})"
        )

    if not model_dir.exists() or not batch_csv_path.exists():
        print(f"\nLewati XAI inference: model ({model_dir}) atau CSV ({batch_csv_path}) belum ditemukan.")
        return

    pairs = load_lexicon_pairs(LEX_JSON) if LEX_JSON.exists() else []
    print(f"\nMemuat model dari: {model_dir}")
    tokenizer = AutoTokenizer.from_pretrained(str(model_dir))
    model = AutoModelForSequenceClassification.from_pretrained(str(model_dir))
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)
    model.eval()

    raw_id2label = getattr(model.config, "id2label", {}) or {}
    id2label = {int(k): str(v) for k, v in raw_id2label.items()}

    df_batch = pd.read_csv(batch_csv_path)
    text_col = "text" if "text" in df_batch.columns else df_batch.columns[0]
    label_col = "label" if "label" in df_batch.columns else None

    samples = []
    for _, row in df_batch.iterrows():
        raw_t = "" if pd.isna(row[text_col]) else str(row[text_col]).strip()
        if not raw_t:
            continue
        samples.append({
            "text": raw_t,
            "label": str(row[label_col]).strip() if label_col and pd.notna(row[label_col]) else None,
        })

    xai_out = compute_faithfulness_samples(model, tokenizer, id2label, samples, pairs, device, top_k=2)
    avg_comp = sum(x["comprehensiveness"] for x in xai_out) / max(1, len(xai_out))
    avg_suff = sum(x["sufficiency"] for x in xai_out) / max(1, len(xai_out))
    acc_id = (
        sum(1 for x in xai_out if x["match"] is True) / max(1, sum(1 for x in xai_out if x["match"] is not None))
    )

    report = {
        "lexicon_entries_count": len(pairs),
        "batch_id_accuracy": round(acc_id, 4),
        "mean_comprehensiveness_top2": round(avg_comp, 4),
        "mean_sufficiency_top2": round(avg_suff, 4),
        "recall_ranking": recall_rows,
        "samples": xai_out,
    }
    OUT_REPORT_JSON.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n=== RINGKASAN XAI & FAITHFULNESS (BATCH ID 24 KELAS) ===")
    print(f"Akurasi Batch ID (clean norm) : {acc_id * 100:.2f}%")
    print(f"Mean Comprehensiveness (top-2): {avg_comp:.4f}")
    print(f"Mean Sufficiency (top-2)       : {avg_suff:.4f}")
    print(f"Laporan tersimpan di           : {OUT_REPORT_JSON}")


if __name__ == "__main__":
    main()
