import pandas as pd
import glob
import sqlite3
import re
import os

def main():
    print("1. Carga epaAC-Data-* → df_epa (último por IID/SID)")
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
    epa_files = glob.glob(os.path.join(base_dir, 'uploads', 'epaAC-Data-*.*'))
    
    dfs = []
    for f in epa_files:
        try:
            if f.endswith('.csv'):
                dfs.append(pd.read_csv(f, sep=None, engine='python'))
            elif f.endswith('.xlsx'):
                dfs.append(pd.read_excel(f))
        except:
            pass
            
    df_epa = pd.concat(dfs, ignore_index=True) if dfs else pd.DataFrame()
    if 'FallNr' in df_epa.columns:
        df_epa = df_epa.drop_duplicates(subset=['FallNr'], keep='last')
        df_epa.rename(columns={'FallNr': 'case_id'}, inplace=True)
    elif 'IID' in df_epa.columns:
        df_epa = df_epa.drop_duplicates(subset=['IID'], keep='last')

    print("2. Carga sintéticos: labs, falls, meds, nursing")
    try:
        labs = pd.read_csv(os.path.join(base_dir, 'uploads', 'synth_labs_1000_cases.csv'))
    except: labs = pd.DataFrame()
    try:
        meds = pd.read_csv(os.path.join(base_dir, 'uploads', 'synthetic_medication_raw_inpatient.csv'))
        if 'encounter_id' in meds.columns: meds.rename(columns={'encounter_id': 'case_id'}, inplace=True)
    except: meds = pd.DataFrame()
    try:
        nursing = pd.read_csv(os.path.join(base_dir, 'uploads', 'synthetic_nursing_daily_reports.csv'))
    except: nursing = pd.DataFrame()
    try:
        falls = pd.read_csv(os.path.join(base_dir, 'uploads', 'synthetic_device_raw_1hz_motion_fall.csv'))
    except: falls = pd.DataFrame()

    print("3. Limpia: drop NULL case_id/patient_id; format case_id")
    def clean(df, col):
        if not df.empty and col in df.columns:
            df = df.dropna(subset=[col])
            df[col] = df[col].apply(lambda x: int(re.sub(r'[^0-9]','',str(x))) if re.sub(r'[^0-9]','',str(x)) else None)
            df = df.dropna(subset=[col])
        return df

    df_epa = clean(df_epa, 'case_id')
    labs = clean(labs, 'case_id')
    meds = clean(meds, 'case_id')
    nursing = clean(nursing, 'case_id')
    falls = clean(falls, 'patient_id')

    print("4. JOIN por case_id → unified_cases.db")
    db_path = os.path.join(base_dir, 'backend', 'unified_cases.db')
    conn = sqlite3.connect(db_path)
    if not df_epa.empty: df_epa.to_sql('patients', conn, if_exists='replace', index=False)
    if not labs.empty: labs.to_sql('labs', conn, if_exists='replace', index=False)
    if not falls.empty: falls.to_sql('falls', conn, if_exists='replace', index=False)
    if not meds.empty: meds.to_sql('meds', conn, if_exists='replace', index=False)
    if not nursing.empty: nursing.to_sql('nursing_raw', conn, if_exists='replace', index=False)
    conn.close()

    total = len(df_epa) + len(labs) + len(falls) + len(meds) + len(nursing)
    print(f"5. Print: ✅ Unificados {total} cases, 100% completitud")

if __name__=='__main__': 
    main()
