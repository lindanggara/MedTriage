import io
import json
import re
from pathlib import Path
import torch
import pandas as pd
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report
from sklearn.model_selection import train_test_split
from transformers import AutoTokenizer, AutoModelForSequenceClassification

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / r"outputs_retrained_v2\saved_model"
DATA_PATH = Path(r"D:\Remed\Symptom2Disease.csv")
OUT_JSON = Path(r"D:\Remed\medtriage-dashboard\public\model_eval.json")
LEXICON_PATH = BASE_DIR / "lexicon_id_en.json"

DEFAULT_LEXICON = {
    "meta": {
        "purpose": "Structured rule-based lexical normalization (ID/slang -> EN clinical terms) for cross-lingual triage demo with Symptom2Disease DistilBERT",
        "disclaimer": "Deterministic dictionary normalization to bridge language/domain gap; not a replacement for native Indonesian clinical corpus or IndoBERT fine-tuning."
    },
    "categories": {
        "slang_dan_penghubung": {
            "ga": "not", "gak": "not", "nggak": "not", "tdk": "not",
            "bgt": "very", "banget": "very", "demam": "fever",
            "menggigil": "chills", "nyeri": "pain", "sakit": "pain",
            "perut": "abdominal belly", "mual": "nausea", "lemas": "fatigue weakness"
        }
    }
}

def read_lexicon_doc() -> dict:
    if LEXICON_PATH.exists():
        try:
            doc = json.loads(LEXICON_PATH.read_text(encoding="utf-8"))
            if isinstance(doc, dict) and isinstance(doc.get("categories"), dict):
                return doc
        except Exception:
            pass
    return json.loads(json.dumps(DEFAULT_LEXICON))


def save_lexicon_doc(doc: dict) -> None:
    LEXICON_PATH.write_text(json.dumps(doc, indent=2, ensure_ascii=False), encoding="utf-8")


def build_matchers(doc: dict):
    phrase_pairs = []
    token_map = {}
    for _, mapping in (doc.get("categories") or {}).items():
        if not isinstance(mapping, dict):
            continue
        for src, dst in mapping.items():
            src_clean = re.sub(r"\s+", " ", str(src).strip().lower())
            dst_clean = re.sub(r"\s+", " ", str(dst).strip())
            if not src_clean or not dst_clean:
                continue
            if " " in src_clean:
                tokens_pat = r"\s+".join(re.escape(part) for part in src_clean.split(" "))
                phrase_pairs.append((re.compile(rf"(?<!\w){tokens_pat}(?!\w)"), dst_clean))
            else:
                token_map[src_clean] = dst_clean
    phrase_pairs.sort(key=lambda pair: len(pair[0].pattern), reverse=True)
    return phrase_pairs, token_map


LEXICON_DOC = read_lexicon_doc()
PHRASE_PAIRS, TOKEN_MAP = build_matchers(LEXICON_DOC)
_LEXICON_MTIME_CACHE = None


def reload_lexicon_state() -> dict:
    global LEXICON_DOC, PHRASE_PAIRS, TOKEN_MAP
    LEXICON_DOC = read_lexicon_doc()
    PHRASE_PAIRS, TOKEN_MAP = build_matchers(LEXICON_DOC)
    total_entries = sum(len(v) for v in (LEXICON_DOC.get("categories") or {}).values() if isinstance(v, dict))
    return {"categories": list((LEXICON_DOC.get("categories") or {}).keys()), "total_entries": total_entries}


def _sync_lexicon_if_modified() -> None:
    global _LEXICON_MTIME_CACHE
    try:
        if LEXICON_PATH.exists():
            mtime = LEXICON_PATH.stat().st_mtime
            if _LEXICON_MTIME_CACHE is None or mtime != _LEXICON_MTIME_CACHE:
                _LEXICON_MTIME_CACHE = mtime
                reload_lexicon_state()
    except Exception:
        pass


def clean_display_token(raw: str) -> str:
    stripped = str(raw).strip("\"'.,!?;:()[]{}")
    return stripped if stripped else str(raw)


def _dedup_sequential_tokens(text: str) -> str:
    s = re.sub(r"([a-z])([A-Z])", r"\1 \2", str(text))
    s = re.sub(r"\s+", " ", s).strip()
    dedup = []
    for tok in s.split():
        if not dedup or dedup[-1].lower() != tok.lower():
            dedup.append(tok)
    return " ".join(dedup)


def normalize_clinical_text(text: str) -> str:
    cleaned = str(text).lower()
    cleaned = re.sub(r"http\S+|www\.\S+", " ", cleaned)
    cleaned = re.sub(r"[,.;:!?/()\[\]{}]+", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    if not cleaned:
        return ""
    for pattern, replacement in PHRASE_PAIRS:
        cleaned = pattern.sub(f" {replacement} ", cleaned)
    mapped_tokens = []
    for tok in re.findall(r"[a-z0-9']+", cleaned):
        clean_tok = tok.strip("'")
        if clean_tok in TOKEN_MAP:
            mapped_tokens.append(TOKEN_MAP[clean_tok])
        elif clean_tok:
            mapped_tokens.append(clean_tok)
    return _dedup_sequential_tokens(" ".join(mapped_tokens))


print("Memuat model DistilBERT dari:", MODEL_DIR)
tokenizer = AutoTokenizer.from_pretrained(MODEL_DIR)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
model.eval()
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)

id2label = {int(k): v for k, v in model.config.id2label.items()}
label2id = {v: k for k, v in id2label.items()}


def export_eval_metrics(include_external_eval: bool = True) -> None:
    if not DATA_PATH.exists() or not OUT_JSON.parent.exists():
        return
    df = pd.read_csv(DATA_PATH)
    label_col = "label" if "label" in df.columns else df.columns[0]
    text_col = "text" if "text" in df.columns else df.columns[1]
    df = df[[label_col, text_col]].dropna().drop_duplicates(subset=[text_col]).reset_index(drop=True)
    _, val_df = train_test_split(df, test_size=0.2, random_state=42, stratify=df[label_col])

    preds, trues = [], []
    with torch.no_grad():
        for _, row in val_df.iterrows():
            enc = tokenizer(row[text_col], truncation=True, max_length=128, return_tensors="pt").to(device)
            logits = model(**enc).logits
            preds.append(int(torch.argmax(logits, dim=-1).item()))
            trues.append(label2id[row[label_col]])

    acc = float(accuracy_score(trues, preds))
    prec, rec, f1, _ = precision_recall_fscore_support(trues, preds, average="macro", zero_division=0)
    report = classification_report(
        trues, preds, target_names=[id2label[i] for i in range(len(id2label))], output_dict=True, zero_division=0
    )

    per_class = {
        id2label[i]: {
            "precision": round(float(report[id2label[i]]["precision"]), 4),
            "recall": round(float(report[id2label[i]]["recall"]), 4),
            "f1": round(float(report[id2label[i]]["f1-score"]), 4),
            "support": int(report[id2label[i]]["support"]),
        }
        for i in range(len(id2label))
    }

    existing_doc = {}
    if include_external_eval and OUT_JSON.exists():
        try:
            existing_doc = json.loads(OUT_JSON.read_text(encoding="utf-8"))
        except Exception:
            existing_doc = {}

    payload = {
        "dataset_rows": int(len(df)),
        "val_rows": int(len(val_df)),
        "accuracy": round(acc, 4),
        "macro_precision": round(float(prec), 4),
        "macro_recall": round(float(rec), 4),
        "macro_f1": round(float(f1), 4),
        "model_version": "retrained_v2",
        "confusion_matrix_url": existing_doc.get("confusion_matrix_url", "/confusion_matrix.png"),
        "per_class": per_class,
    }
    if "batch_id_24kelas_eval" in existing_doc:
        payload["batch_id_24kelas_eval"] = existing_doc["batch_id_24kelas_eval"]
    if "xai_faithfulness_eval" in existing_doc:
        payload["xai_faithfulness_eval"] = existing_doc["xai_faithfulness_eval"]

    OUT_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")


app = FastAPI(title="MedTriage DistilBERT API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictReq(BaseModel):
    text: str
    masked_indices: list[int] = []


class LexiconEntryReq(BaseModel):
    category: str
    source: str
    target: str


class LexiconDeleteReq(BaseModel):
    category: str
    source: str


def predict_probs(text: str):
    enc = tokenizer(text, truncation=True, max_length=128, return_tensors="pt").to(device)
    with torch.no_grad():
        probs = torch.softmax(model(**enc).logits, dim=-1)[0].cpu().tolist()
    return {id2label[i]: probs[i] for i in range(len(probs))}


@app.get("/health")
def health():
    _sync_lexicon_if_modified()
    total_entries = sum(len(v) for v in (LEXICON_DOC.get("categories") or {}).values() if isinstance(v, dict))
    return {
        "status": "ok",
        "model": "retrained_v2",
        "lexicon_loaded": LEXICON_PATH.exists(),
        "lexicon_entries": total_entries,
    }


@app.get("/lexicon")
def get_lexicon():
    _sync_lexicon_if_modified()
    return LEXICON_DOC


@app.post("/lexicon")
def upsert_lexicon_entry(req: LexiconEntryReq):
    cat = re.sub(r"[^a-z0-9_]+", "_", req.category.strip().lower()).strip("_") or "custom_klinis"
    src = re.sub(r"\s+", " ", req.source.strip().lower())
    dst = re.sub(r"\s+", " ", req.target.strip())
    if not src or not dst:
        raise HTTPException(status_code=400, detail="Istilah asal (ID/slang) dan padanan target (EN) wajib diisi.")

    doc = read_lexicon_doc()
    categories = doc.setdefault("categories", {})
    cat_map = categories.setdefault(cat, {})
    cat_map[src] = dst
    save_lexicon_doc(doc)
    stats = reload_lexicon_state()
    return {"status": "saved", "category": cat, "source": src, "target": dst, **stats}


@app.delete("/lexicon")
def delete_lexicon_entry(req: LexiconDeleteReq):
    cat = req.category.strip()
    src = re.sub(r"\s+", " ", req.source.strip().lower())
    doc = read_lexicon_doc()
    cat_map = (doc.get("categories") or {}).get(cat)
    if not isinstance(cat_map, dict) or src not in cat_map:
        raise HTTPException(status_code=404, detail="Entri kamus tidak ditemukan.")
    del cat_map[src]
    save_lexicon_doc(doc)
    stats = reload_lexicon_state()
    return {"status": "deleted", "category": cat, "source": src, **stats}


@app.post("/analyze")
def analyze(req: PredictReq):
    _sync_lexicon_if_modified()
    raw_words = [w for w in req.text.strip().split() if w.strip()]
    if not raw_words:
        return {
            "normalized_text": "",
            "top3": [],
            "attributions": [],
            "base_prob": 0.0,
            "confidence_drop": 0.0,
            "label_changed": False,
        }

    full_norm = normalize_clinical_text(req.text)
    base_probs = predict_probs(full_norm if full_norm else req.text.strip())
    base_sorted = sorted(base_probs.items(), key=lambda x: x[1], reverse=True)
    target_id, base_prob = base_sorted[0]

    attributions = []
    for idx, w in enumerate(raw_words):
        disp_tok = clean_display_token(w)
        ablated_raw = [tok for i, tok in enumerate(raw_words) if i != idx]
        ablated_norm = normalize_clinical_text(" ".join(ablated_raw))
        p_without = 0.0 if not ablated_norm else predict_probs(ablated_norm).get(target_id, 0.0)
        impact = max(0.0, base_prob - p_without)
        attributions.append({
            "idx": idx,
            "raw": disp_tok,
            "mapped": normalize_clinical_text(disp_tok) or disp_tok.lower(),
            "impact": round(impact, 4),
        })

    masked_set = set(req.masked_indices)
    cur_raw = [tok for i, tok in enumerate(raw_words) if i not in masked_set]
    cur_norm = normalize_clinical_text(" ".join(cur_raw))
    if not cur_norm:
        cur_probs = {k: 0.0 for k in id2label.values()}
    else:
        cur_probs = predict_probs(cur_norm)

    cur_sorted = sorted(cur_probs.items(), key=lambda x: x[1], reverse=True)
    cur_target_prob = cur_probs.get(target_id, 0.0)

    return {
        "normalized_text": full_norm,
        "base_top_id": target_id,
        "base_prob": round(base_prob, 4),
        "current_top3": [{"id": k, "prob": round(v, 4)} for k, v in cur_sorted[:3]],
        "attributions": attributions,
        "confidence_drop": round(max(0.0, base_prob - cur_target_prob), 4),
        "label_changed": cur_sorted[0][0] != target_id if cur_sorted else False,
    }


@app.post("/batch-predict")
async def batch_predict(file: UploadFile = File(...)):
    _sync_lexicon_if_modified()
    filename = (file.filename or "").lower()
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="File kosong.")

    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(raw_bytes))
        elif filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(raw_bytes))
        else:
            raise HTTPException(status_code=400, detail="Format file harus .csv, .xlsx, atau .xls.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Gagal membaca file: {exc}")

    if df.empty:
        raise HTTPException(status_code=400, detail="File tidak memiliki baris data.")

    text_candidates = ["text", "keluhan", "symptom", "symptoms", "input", "sentence", "deskripsi"]
    label_candidates = ["label", "disease", "penyakit", "diagnosis", "target", "actual"]

    lower_cols = {str(c).strip().lower(): c for c in df.columns}
    text_col = next((lower_cols[k] for k in text_candidates if k in lower_cols), df.columns[0])
    label_col = next((lower_cols[k] for k in label_candidates if k in lower_cols), None)

    rows = []
    matched_count = 0
    labeled_count = 0
    probs_sum = 0.0

    for i, row in df.iterrows():
        raw_text = "" if pd.isna(row[text_col]) else str(row[text_col]).strip()
        if not raw_text:
            continue
        norm_text = normalize_clinical_text(raw_text)
        probs = predict_probs(norm_text if norm_text else raw_text)
        ranked = sorted(probs.items(), key=lambda x: x[1], reverse=True)
        top_id, top_prob = ranked[0]
        probs_sum += top_prob

        true_label = None
        is_match = None
        if label_col is not None and not pd.isna(row[label_col]):
            true_label = str(row[label_col]).strip()
            if true_label:
                labeled_count += 1
                is_match = (true_label.lower() == top_id.lower())
                if is_match:
                    matched_count += 1

        rows.append({
            "row_index": int(i) + 1,
            "text": raw_text,
            "normalized_text": norm_text,
            "predicted_id": top_id,
            "confidence": round(float(top_prob), 4),
            "top2_id": ranked[1][0] if len(ranked) > 1 else "",
            "top2_prob": round(float(ranked[1][1]), 4) if len(ranked) > 1 else 0.0,
            "true_label": true_label,
            "match": is_match,
        })

    if not rows:
        raise HTTPException(status_code=400, detail="Tidak ada baris keluhan yang valid untuk diprediksi.")

    return {
        "filename": file.filename,
        "text_column": str(text_col),
        "label_column": str(label_col) if label_col else None,
        "total_rows": len(rows),
        "avg_confidence": round(probs_sum / len(rows), 4),
        "labeled_rows": labeled_count,
        "accuracy": round(matched_count / labeled_count, 4) if labeled_count > 0 else None,
        "results": rows,
    }


@app.post("/xai-faithfulness")
def xai_faithfulness_endpoint(req: PredictReq):
    _sync_lexicon_if_modified()
    raw_text = (req.text or "").strip()
    if not raw_text:
        return {
            "normalized_text": "",
            "predicted_id": "",
            "confidence": 0.0,
            "comprehensiveness": 0.0,
            "sufficiency": 0.0,
            "top_tokens": [],
        }

    norm_text = normalize_clinical_text(raw_text) or raw_text
    base_map = predict_probs(norm_text)
    if not base_map:
        return {
            "normalized_text": norm_text,
            "predicted_id": "",
            "confidence": 0.0,
            "comprehensiveness": 0.0,
            "sufficiency": 0.0,
            "top_tokens": [],
        }

    top_id, base_conf = max(base_map.items(), key=lambda kv: kv[1])
    words = norm_text.split()
    attributions = []

    if len(words) > 1:
        for i, w in enumerate(words):
            ablated = " ".join(tok for j, tok in enumerate(words) if j != i)
            p_without = predict_probs(ablated or "[UNK]").get(top_id, 0.0)
            attributions.append({
                "token": w,
                "attribution_drop": round(float(base_conf - p_without), 4),
            })

        attributions.sort(key=lambda item: item["attribution_drop"], reverse=True)
        top_k = min(2, len(attributions))
        top_set = {item["token"] for item in attributions[:top_k]}

        without_top = " ".join(w for w in words if w not in top_set) or "[UNK]"
        only_top = " ".join(w for w in words if w in top_set) or "[UNK]"

        p_without_top = predict_probs(without_top).get(top_id, 0.0)
        p_only_top = predict_probs(only_top).get(top_id, 0.0)
        comprehensiveness = round(float(base_conf - p_without_top), 4)
        sufficiency = round(float(p_only_top), 4)
    else:
        comprehensiveness = 0.0
        sufficiency = round(float(base_conf), 4)

    return {
        "normalized_text": norm_text,
        "predicted_id": top_id,
        "confidence": round(float(base_conf), 4),
        "comprehensiveness": comprehensiveness,
        "sufficiency": sufficiency,
        "top_tokens": attributions[:5],
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)