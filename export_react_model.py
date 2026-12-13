import json
import joblib
import numpy as np

artifacts = joblib.load("medtriage_artifacts.joblib")
pipeline = artifacts["pipeline"]
vectorizer = pipeline.named_steps["tfidf"]
clf = pipeline.named_steps["clf"]

vocab = {term: int(idx) for term, idx in vectorizer.vocabulary_.items()}
idf = [round(float(x), 6) for x in vectorizer.idf_]
coef = [[round(float(w), 6) for w in row] for row in clf.coef_]
intercept = [round(float(b), 6) for b in clf.intercept_]

payload = {
    "best_model_name": artifacts["best_model_name"],
    "classes": artifacts["classes"],
    "eda": artifacts["eda_summary"],
    "metrics": artifacts["metrics"],
    "sample_texts": artifacts["sample_texts"],
    "tfidf": {
        "ngram_range": list(vectorizer.ngram_range),
        "vocab": vocab,
        "idf": idf
    },
    "model": {
        "coef": coef,
        "intercept": intercept
    }
}

with open("model_data.json", "w", encoding="utf-8") as f:
    json.dump(payload, f, separators=(",", ":"))

print("Berhasil mengekspor model_data.json")
print("Ukuran fitur vocab:", len(vocab), "| Jumlah kelas:", len(artifacts["classes"]))
