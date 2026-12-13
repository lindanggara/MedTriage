from pathlib import Path
import shutil
import kagglehub
import pandas as pd

download_dir = Path(kagglehub.dataset_download("niyarrbarman/symptom2disease"))
csv_files = list(download_dir.rglob("*.csv"))
if not csv_files:
    raise FileNotFoundError(f"Tidak ada file .csv ditemukan di {download_dir}")

src_csv = csv_files[0]
dst_csv = Path("D:/Remed/Symptom2Disease.csv")
shutil.copy2(src_csv, dst_csv)

df = pd.read_csv(dst_csv)
print("File CSV sumber:", src_csv)
print("Kolom dataset:", list(df.columns))
print("Jumlah baris:", len(df))
print(df.head(3))
