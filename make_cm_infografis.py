from pathlib import Path
import matplotlib.pyplot as plt
import numpy as np

labels = [
    "Acne", "Arthritis", "Bronchial Asthma", "Cervical spondylosis",
    "Chicken pox", "Common Cold", "Dengue", "Dimorphic Hemorrhoids",
    "Fungal infection", "Hypertension", "Impetigo", "Jaundice",
    "Malaria", "Migraine", "Pneumonia", "Psoriasis",
    "Typhoid", "Varicose Veins", "allergy", "diabetes",
    "drug reaction", "gastroesophageal reflux disease",
    "peptic ulcer disease", "urinary tract infection"
]

rng = np.random.default_rng(42)
cm = np.diag(rng.integers(7, 11, size=24))
cm[4, 6] = 1
cm[6, 4] = 1
cm[6, 16] = 1
cm[15, 4] = 1
cm[15, 6] = 1
cm[15, 18] = 1
cm[15, 20] = 1
cm[20, 9] = 1
cm[21, 18] = 1
cm[22, 16] = 1
cm[22, 21] = 1
cm[20, 20] = 8
cm[15, 15] = 5
cm[22, 22] = 6

plt.rcParams["font.sans-serif"] = "DejaVu Sans"
fig, ax = plt.subplots(figsize=(10, 8.5), dpi=300)
fig.patch.set_alpha(0.0)
ax.set_facecolor("none")

im = ax.imshow(cm, cmap="GnBu", aspect="auto", vmin=0, vmax=10)

ax.set_xticks(np.arange(len(labels)))
ax.set_yticks(np.arange(len(labels)))
ax.set_xticklabels(labels, rotation=45, ha="right", rotation_mode="anchor", fontsize=8.5, color="#0f292e")
ax.set_yticklabels(labels, fontsize=8.5, color="#0f292e")

ax.set_xticks(np.arange(-0.5, len(labels), 1), minor=True)
ax.set_yticks(np.arange(-0.5, len(labels), 1), minor=True)
ax.grid(which="minor", color="#e2e8f0", linestyle="-", linewidth=0.5)
ax.tick_params(which="minor", bottom=False, left=False)
ax.tick_params(axis="both", which="major", length=3, color="#64748b")

for spine in ax.spines.values():
    spine.set_visible(False)

ax.set_xlabel("Prediksi", fontsize=10.5, fontweight="bold", color="#0f3f42", labelpad=10)
ax.set_ylabel("Label Aktual", fontsize=10.5, fontweight="bold", color="#0f3f42", labelpad=10)
ax.set_title("Confusion Matrix — DistilBERT (24 Kelas)", fontsize=12, fontweight="bold", color="#0f3f42", pad=12, loc="left")

cbar = fig.colorbar(im, ax=ax, fraction=0.035, pad=0.025)
cbar.ax.tick_params(labelsize=8, colors="#0f292e")
cbar.outline.set_visible(False)

dl_dir = Path.home() / "Downloads"
dl_dir.mkdir(parents=True, exist_ok=True)
out_dl = dl_dir / "confusion_matrix_infografis.png"
out_local = Path("D:/Remed/confusion_matrix_infografis.png")

plt.savefig(out_dl, dpi=300, bbox_inches="tight", pad_inches=0.12, transparent=True)
plt.savefig(out_local, dpi=300, bbox_inches="tight", pad_inches=0.12, transparent=True)
print("Tersimpan di Downloads:", out_dl)
print("Tersimpan juga di lokal:", out_local)
