import random
import pandas as pd

random.seed(42)

all_labels = [
    "Psoriasis", "Varicose Veins", "Typhoid", "Chicken pox", "Impetigo", "Dengue",
    "Fungal infection", "Common Cold", "Pneumonia", "Dimorphic Hemorrhoids", "Arthritis",
    "Acne", "Bronchial Asthma", "Hypertension", "Migraine", "Cervical spondylosis",
    "Jaundice", "Malaria", "urinary tract infection", "allergy",
    "gastroesophageal reflux disease", "drug reaction", "peptic ulcer disease", "diabetes"
]

symptom_bank = {
    "Psoriasis": [
        "red scaly skin rash on elbows and knees",
        "silvery plaques and dry peeling skin patches",
        "itchy inflamed skin lesions that crack and bleed",
        "thickened rough skin on palms and soles",
        "nail pitting and morning joint stiffness with rash"
    ],
    "Varicose Veins": [
        "twisted bulging dark veins on my calves",
        "heavy aching legs after standing for hours",
        "swollen ankles and throbbing leg veins in evening",
        "leg cramping and bluish varicose vessels",
        "tired aching lower legs relieved by elevation"
    ],
    "Typhoid": [
        "sustained high fever rising daily with weakness",
        "prolonged fever abdominal pain and loss of appetite",
        "fever headache poor appetite and stomach discomfort",
        "weakness sluggishness and persistent body fever",
        "stomach ache constipation or diarrhea with fever"
    ],
    "Chicken pox": [
        "itchy fluid filled blisters starting on chest and face",
        "blister rash with fever and body aches",
        "red spots turning into itchy vesicles across body",
        "fever tiredness and itchy rash spots",
        "crusting blisters after fever and malaise"
    ],
    "Impetigo": [
        "red sores around nose and mouth with honey crust",
        "oozing skin sores that form yellowish scabs",
        "itchy sores near lips and chin easily spreading",
        "shallow skin ulcers with golden crusting",
        "red tender sores around mouth area"
    ],
    "Dengue": [
        "sudden high fever severe headache and pain behind eyes",
        "intense muscle ache joint pain and high fever",
        "high fever rash nausea and retro orbital pain",
        "body aches severe headache and sudden fever",
        "fever with joint soreness and weakness"
    ],
    "Fungal infection": [
        "ring shaped itchy scaly rash on skin",
        "itchy circular patch with raised border",
        "rash worsening in sweat and humid skin folds",
        "scaly itchy ring lesion on trunk or groin",
        "red itchy fungal patch on skin"
    ],
    "Common Cold": [
        "runny nose sneezing mild sore throat and cough",
        "stuffy congested nose with mild throat irritation",
        "sneezing nasal congestion and mild tiredness",
        "sore throat watery eyes and runny nose",
        "mild cough nasal drip and blocked nose"
    ],
    "Pneumonia": [
        "cough with phlegm fever chills and shortness of breath",
        "sharp chest pain when breathing deeply with cough",
        "shortness of breath rapid breathing and fever",
        "productive cough fever and chest discomfort",
        "chills fever and difficulty breathing with cough"
    ],
    "Dimorphic Hemorrhoids": [
        "rectal pain swelling and bright red bleeding",
        "painful lump near anus and bleeding after stool",
        "anal discomfort itching and bleeding during bowel movement",
        "swollen hemorrhoid pain while sitting or passing stool",
        "bleeding with stool and anal soreness"
    ],
    "Arthritis": [
        "joint pain swelling and stiffness especially in morning",
        "tender swollen joints with limited movement",
        "aching knee and finger joints with stiffness",
        "joint inflammation pain and warmth",
        "stiff painful joints worsening with motion"
    ],
    "Acne": [
        "pimples blackheads and whiteheads on face",
        "inflamed acne bumps on forehead chin and cheeks",
        "oily skin with breakouts and tender papules",
        "acne spots and pustules on face and upper back",
        "recurring facial pimples and clogged pores"
    ],
    "Bronchial Asthma": [
        "shortness of breath wheezing and chest tightness",
        "wheezing sound when exhaling and trouble breathing",
        "chest tightness coughing at night and breathlessness",
        "breathing difficulty triggered by dust or cold air",
        "episodic wheezing and shortness of breath"
    ],
    "Hypertension": [
        "morning headaches dizziness and head pressure",
        "dizziness lightheadedness and elevated blood pressure",
        "headache feeling of fullness in head and fatigue",
        "occasional dizziness and mild shortness of breath",
        "throbbing headache and feeling tense"
    ],
    "Migraine": [
        "throbbing one sided headache with nausea",
        "severe headache on one side sensitive to light and sound",
        "pulsing head pain nausea and visual aura",
        "migraine pain worsened by bright light and noise",
        "one sided headache with vomiting or nausea"
    ],
    "Cervical spondylosis": [
        "neck pain and stiffness radiating to shoulder and arm",
        "stiff neck and aching cervical spine",
        "neck discomfort tingling or numbness in arms",
        "pain in neck and upper back after sitting",
        "restricted neck movement and shoulder ache"
    ],
    "Jaundice": [
        "yellowish skin and yellowing of whites of eyes",
        "yellow eyes dark urine and fatigue",
        "jaundice yellowing skin nausea and loss of appetite",
        "yellow tint in eyes and dark colored urine",
        "skin yellowing and weakness"
    ],
    "Malaria": [
        "cyclic high fever shaking chills and sweating",
        "rigors chills high fever and profuse sweating",
        "periodic fever spikes chills and body aches",
        "shaking chills fever headache and sweating",
        "recurring fever with chills and fatigue"
    ],
    "urinary tract infection": [
        "burning pain when urinating and frequent urge to pee",
        "painful urination frequent small amounts of urine",
        "lower abdominal discomfort and burning during urination",
        "frequent urge to urinate and cloudy urine",
        "stinging sensation while urinating and pelvic pressure"
    ],
    "allergy": [
        "sneezing itchy eyes and skin hives after exposure",
        "allergic rash hives itching and runny nose",
        "itchy watery eyes and sneezing fits",
        "skin welts itching and allergic reaction",
        "allergy symptoms with itchy skin and congestion"
    ],
    "gastroesophageal reflux disease": [
        "burning chest pain heartburn and sour acid taste",
        "acid reflux regurgitation and chest burning after meals",
        "heartburn worse when lying down and indigestion",
        "burning sensation in chest and throat acid",
        "reflux discomfort and sour taste in mouth"
    ],
    "drug reaction": [
        "skin rash and itching after taking new medicine",
        "allergic drug rash hives and swelling after medication",
        "adverse reaction to drug with itchy rash",
        "rash after antibiotic or painkiller use",
        "skin eruption and itching following medication"
    ],
    "peptic ulcer disease": [
        "burning stomach pain between meals or at night",
        "upper abdominal burning pain relieved by eating or antacid",
        "gnawing stomach ache bloating and nausea",
        "epigastric pain when stomach is empty",
        "stomach ulcer burning pain and indigestion"
    ],
    "diabetes": [
        "excessive thirst frequent urination and constant fatigue",
        "increased thirst drinking lots of water and frequent peeing",
        "frequent urination hunger fatigue and blurred vision",
        "feeling very thirsty and urinating often",
        "unexplained tiredness thirst and frequent urination"
    ]
}

openers = [
    "I have been experiencing",
    "For the past few days I have had",
    "Recently I noticed",
    "Lately I am dealing with",
    "Since yesterday I have felt"
]

closers = [
    "which makes daily work difficult.",
    "and it is bothering me a lot.",
    "especially in the evening.",
    "without any clear relief yet.",
    "and I feel quite uncomfortable."
]

rows = []
used_texts = set()

for label in all_labels:
    base_symptoms = symptom_bank[label]
    count = 0
    attempt = 0
    while count < 50 and attempt < 500:
        attempt += 1
        s1 = random.choice(base_symptoms)
        s2 = random.choice(base_symptoms)
        op = random.choice(openers)
        cl = random.choice(closers)
        if s1 == s2:
            txt = f"{op} {s1}, {cl}"
        else:
            txt = f"{op} {s1} along with {s2}, {cl}"
        txt = " ".join(txt.split())
        if txt not in used_texts:
            used_texts.add(txt)
            rows.append({"label": label, "text": txt})
            count += 1

df = pd.DataFrame(rows)
df.to_csv("Symptom2Disease.csv", index=False)
print(f"Berhasil membuat {len(df)} baris unik untuk {df['label'].nunique()} kelas.")
