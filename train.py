import json
import re
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

def clean_text(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

def resolve_columns(df: pd.DataFrame) -> tuple[str, str]:
    text_candidates = ["text", "symptom", "symptoms", "description", "complaint"]
    label_candidates = ["label", "disease", "prognosis", "condition", "category"]

    text_col = next((c for c in text_candidates if c in df.columns), None)
    label_col = next((c for c in label_candidates if c in df.columns), None)

    if text_col is None or label_col is None:
        raise ValueError(
            f"Kolom teks/label tidak ditemukan. Kolom tersedia: {list(df.columns)}. "
            "Pastikan ada kolom teks (misal 'text') dan label (misal 'label' atau 'prognosis')."
        )
    return text_col, label_col

def main():
    raw_df = pd.read_csv("Symptom2Disease.csv")
    text_col, label_col = resolve_columns(raw_df)

    df = (
        raw_df[[text_col, label_col]]
        .rename(columns={text_col: "text", label_col: "label"})
        .dropna()
        .drop_duplicates(subset=["text"])
        .reset_index(drop=True)
    )
    df["clean_text"] = df["text"].apply(clean_text)
    df = df[df["clean_text"].str.len() > 0].reset_index(drop=True)
    df["word_count"] = df["clean_text"].apply(lambda x: len(x.split()))

    # Tandai apakah data berasal dari template generator lokal (1200 baris template) atau CSV eksternal
    is_synthetic = len(df) == 1200 and df["text"].str.contains(
        r"which makes daily work difficult\.|and it is bothering me a lot\.|especially in the evening\.|without any clear relief yet\.|and I feel quite uncomfortable\.",
        regex=True,
    ).all()

    X_train, X_test, y_train, y_test = train_test_split(
        df["clean_text"],
        df["label"],
        test_size=0.2,
        random_state=42,
        stratify=df["label"],
    )

    models = {
        "TF-IDF + Logistic Regression": Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, stop_words="english")),
            ("clf", LogisticRegression(max_iter=1000, C=2.0, random_state=42)),
        ]),
        "TF-IDF + LinearSVC": Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, stop_words="english")),
            ("clf", LinearSVC(C=1.0, random_state=42)),
        ]),
        "TF-IDF + MultinomialNB": Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, stop_words="english")),
            ("clf", MultinomialNB(alpha=0.5)),
        ]),
        "TF-IDF + Random Forest": Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, stop_words="english")),
            ("clf", RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)),
        ]),
    }

    metrics_summary = {}
    best_name = None
    best_f1 = -1.0
    best_pipeline = None

    for name, pipe in models.items():
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        acc = float(accuracy_score(y_test, preds))
        prec = float(precision_score(y_test, preds, average="macro", zero_division=0))
        rec = float(recall_score(y_test, preds, average="macro", zero_division=0))
        f1 = float(f1_score(y_test, preds, average="macro", zero_division=0))

        metrics_summary[name] = {
            "accuracy": round(acc, 4),
            "macro_precision": round(prec, 4),
            "macro_recall": round(rec, 4),
            "macro_f1": round(f1, 4),
        }

        if f1 > best_f1:
            best_f1 = f1
            best_name = name
            best_pipeline = pipe

    classes = sorted(df["label"].unique().tolist())
    sample_texts = (
        df.groupby("label")["text"]
        .first()
        .reset_index()
        .to_dict(orient="records")
    )

    eda_summary = {
        "total_rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "num_classes": int(len(classes)),
        "avg_words": round(float(df["word_count"].mean()), 2),
        "is_synthetic": bool(is_synthetic),
    }

    artifacts = {
        "best_model_name": best_name,
        "pipeline": best_pipeline,
        "classes": classes,
        "total_rows": int(len(df)),
        "num_classes": int(len(classes)),
        "eda_summary": eda_summary,
        "sample_texts": sample_texts,
        "metrics": metrics_summary,
    }

    joblib.dump(artifacts, "medtriage_artifacts.joblib")
    with open("metrics_infographic.json", "w", encoding="utf-8") as f:
        json.dump(
            {
                "best_model": best_name,
                "eda": eda_summary,
                "metrics": metrics_summary,
            },
            f,
            indent=2,
        )

    print("Training selesai. Model terbaik:", best_name)
    print(json.dumps({"eda": eda_summary, "metrics": metrics_summary}, indent=2))

if __name__ == "__main__":
    main()
