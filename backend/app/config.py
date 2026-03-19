import os

UPLOAD_DIR = os.environ.get(
    "UPLOAD_DIR",
    os.path.join(os.path.dirname(__file__), "..", "uploads")
)
os.makedirs(UPLOAD_DIR, exist_ok=True)

MISSING_VALUE_STRINGS = {"null", "missing", "unknow", "unknown", "nan", "n/a", "na", "none", "", "-", "?"}

CANONICAL_FIELDS = [
    "patient_id", "case_id", "encounter_id",
    "event_datetime", "admission_date", "discharge_date",
    "lab_parameter", "lab_value", "lab_unit", "lab_ref_low", "lab_ref_high", "lab_flag",
    "medication_name", "medication_dose", "medication_route", "medication_frequency",
    "note_text", "note_date", "note_author",
    "icd_code", "icd_description", "ops_code", "ops_description",
    "epa_score", "epa_domain", "epa_assessment_date",
    "device_movement_index", "device_fall_event", "device_timestamp",
    "sex", "age", "birth_date",
    "facility_id", "ward", "physician_id",
]

MAPPING_DICTIONARY = {
    # patient identifiers
    "patient_id": ["patient_id", "patientid", "pat_id", "pid", "patient", "pat_nr", "patientnr",
                   "patient_number", "subject_id", "subject_uid", "person_id"],
    "case_id": ["case_id", "caseid", "case", "fall_id", "fallnr", "episode_id", "encounter_id",
                "aufnahmenr", "visit_id", "admission_id"],
    "event_datetime": ["event_datetime", "timestamp", "date", "datetime", "collection_date",
                       "specimen_datetime", "obs_time", "report_date", "event_date", "date_time",
                       "aufnahmedatum", "entlassdatum", "specdt", "spec_dt", "specimen_date",
                       "sample_date", "lab_date", "measurement_date"],
    "sex": ["sex", "gender", "geschlecht"],
    "age": ["age", "age_years", "alter", "age_at_admission"],
    # lab
    "lab_parameter": ["lab_parameter", "test_name", "parameter", "analyte", "laborwert", "test"],
    "lab_value": ["lab_value", "value", "result", "wert", "ergebnis", "result_value", "val"],
    "lab_unit": ["lab_unit", "unit", "einheit", "uom", "unit_measure", "uom_standard"],
    "lab_ref_low": ["lab_ref_low", "ref_low", "reference_low", "normal_low", "referenzbereich_min",
                     "na_low", "k_low", "creat_low", "egfr_low", "gluc_low", "hb_low", "wbc_low",
                     "plt_low", "crp_low", "alt_low", "ast_low", "bili_low", "alb_low", "inr_low", "lact_low"],
    "lab_ref_high": ["lab_ref_high", "ref_high", "reference_high", "normal_high", "referenzbereich_max",
                     "na_high", "k_high", "creat_high", "egfr_high", "gluc_high", "hb_high", "wbc_high",
                     "plt_high", "crp_high", "alt_high", "ast_high", "bili_high", "alb_high", "inr_high", "lact_high"],
    "lab_flag": ["lab_flag", "flag", "abnormal_flag", "result_flag",
                 "na_flag", "k_flag", "creat_flag", "egfr_flag", "gluc_flag", "hb_flag", "wbc_flag",
                 "plt_flag", "crp_flag", "alt_flag", "ast_flag", "bili_flag", "alb_flag", "inr_flag", "lact_flag"],
    "lab_value": ["lab_value", "value", "result", "wert", "ergebnis", "result_value", "val",
                  # Common lab abbreviations
                  "na", "sodium", "k", "potassium", "kalium",
                  "creat", "creatinine", "kreatinin",
                  "egfr", "gfr",
                  "gluc", "glucose", "blutzucker",
                  "hb", "hemoglobin", "haemoglobin", "haemoglobin",
                  "wbc", "leucocytes", "leukozyten",
                  "plt", "platelets", "thrombozyten",
                  "crp", "c_reactive_protein",
                  "alt", "gpt", "alat",
                  "ast", "got", "asat",
                  "bili", "bilirubin",
                  "alb", "albumin",
                  "inr", "quick",
                  "lact", "lactate", "laktat"],
    # medication
    "medication_name": ["medication_name", "drug_name", "medikament", "wirkstoff", "substance",
                        "drug", "medication", "med_name", "product_name"],
    "medication_dose": ["medication_dose", "dose", "dosis", "dosage", "amount"],
    "medication_route": ["medication_route", "route", "applikationsweg", "administration_route"],
    # nursing
    "note_text": ["note_text", "nursing_note_free_text", "free_text", "note", "notiz", "text",
                  "report_text", "observation"],
    "note_date": ["note_date", "documentation_date", "report_date", "note_datetime"],
    # ICD / OPS
    "icd_code": ["icd_code", "icd10_code", "icd", "diagnose_code", "diagnosis_code"],
    "icd_description": ["icd_description", "diagnose_text", "diagnosis_description", "diagnosis"],
    "ops_code": ["ops_code", "ops", "procedure_code", "eingriff_code"],
    # device
    "device_fall_event": ["fall_event_0_1", "fall_event", "sturz", "fall"],
    "device_movement_index": ["movement_index_0_100", "movement_score_0_100", "movement_index"],
    "device_timestamp": ["timestamp", "device_timestamp"],
}
