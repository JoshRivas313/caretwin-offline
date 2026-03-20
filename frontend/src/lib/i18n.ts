export type Lang = "en" | "de" | "es";

export const LANG_LABELS: Record<Lang, string> = {
  en: "English",
  de: "Deutsch",
  es: "Español",
};

export const LANG_FLAGS: Record<Lang, string> = {
  en: "🇬🇧",
  de: "🇩🇪",
  es: "🇪🇸",
};

type TranslationKeys = {
  // Sidebar
  sidebar_brand: string;
  sidebar_subtitle: string;
  nav_overview: string;
  nav_sources: string;
  nav_mapping: string;
  nav_quality: string;
  nav_cases: string;
  nav_roi: string;
  nav_settings: string;
  // TopBar
  search_placeholder: string;
  // Overview page
  overview_title: string;
  upload_title: string;
  upload_drag: string;
  upload_formats: string;
  uploading: string;
  no_files: string;
  metric_quality: string;
  metric_files: string;
  metric_anomalies: string;
  metric_confidence: string;
  files_processed: string;
  total_rows: string;
  critical: string;
  semantic_engine: string;
  data_axes: string;
  recent_issues: string;
  no_issues: string;
  ready: string;
  pending: string;
  // Cases
  cases_title: string;
  cases_search: string;
  cases_rebuild: string;
  cases_building: string;
  cases_select: string;
  cases_select_sub: string;
  cases_no_found: string;
  trust_score: string;
  case_id: string;
  patient: string;
  nursing_docs: string;
  lab_results: string;
  medication: string;
  icd_ops: string;
  epa_assessment: string;
  device_sensor: string;
  // ROI
  roi_title: string;
  roi_dach_market: string;
  roi_total_impact: string;
  roi_annual_savings: string;
  roi_current_metrics: string;
  roi_automation_rate: string;
  roi_hours_saved: string;
  roi_cost_saved: string;
  roi_quality_caught: string;
  roi_projection: string;
  roi_operational: string;
  roi_clinical: string;
  roi_market: string;
  roi_automation_breakdown: string;
  // Quality
  quality_title: string;
  // Mapping
  mapping_title: string;
  // Settings
  settings_title: string;
  // Common
  process: string;
  view: string;
  rows: string;
  cols: string;
  issues: string;
};

const translations: Record<Lang, TranslationKeys> = {
  en: {
    sidebar_brand: "CareTwin",
    sidebar_subtitle: "Offline Intelligence",
    nav_overview: "Overview",
    nav_sources: "Data Sources",
    nav_mapping: "AI Mapping",
    nav_quality: "Quality & Anomalies",
    nav_cases: "Unified Cases",
    nav_roi: "Business Impact",
    nav_settings: "Settings",
    search_placeholder: "Search records...",
    overview_title: "Smart Health Data Mapping",
    upload_title: "Upload Data Files",
    upload_drag: "Drag & drop files here",
    upload_formats: "CSV, XLSX, TXT, PDF, DOCX — multiple files supported",
    uploading: "Uploading...",
    no_files: "No files uploaded yet",
    metric_quality: "Global Data Quality",
    metric_files: "Files Processed",
    metric_anomalies: "Anomalies Detected",
    metric_confidence: "AI Mapping Confidence",
    files_processed: "files processed",
    total_rows: "total rows",
    critical: "critical",
    semantic_engine: "Semantic mapping engine",
    data_axes: "Data Axes & Completeness",
    recent_issues: "Recent Quality Issues",
    no_issues: "No issues detected yet.",
    ready: "READY",
    pending: "PENDING",
    cases_title: "Unified Patient Cases",
    cases_search: "Search case or patient ID...",
    cases_rebuild: "Rebuild Cases",
    cases_building: "Building…",
    cases_select: "Select a case to view details",
    cases_select_sub: "Processed and mapped files are linked by canonical patient & case identifiers",
    cases_no_found: "No cases found. Process files and rebuild cases.",
    trust_score: "Trust Score",
    case_id: "Case ID",
    patient: "Patient",
    nursing_docs: "Nursing Documentation",
    lab_results: "Laboratory Results",
    medication: "Medication",
    icd_ops: "ICD / OPS Codes",
    epa_assessment: "EPA (Geriatric Assessment)",
    device_sensor: "Device / Sensor Data",
    roi_title: "Business Impact & ROI",
    roi_dach_market: "DACH Healthcare Market",
    roi_total_impact: "Total Projected Impact",
    roi_annual_savings: "Annual savings across",
    roi_current_metrics: "Current Session Metrics",
    roi_automation_rate: "Automation Rate",
    roi_hours_saved: "Hours Saved",
    roi_cost_saved: "Cost Saved",
    roi_quality_caught: "Quality Issues Caught",
    roi_projection: "Annual DACH Projection",
    roi_operational: "Operational Savings",
    roi_clinical: "Clinical Impact",
    roi_market: "Market Efficiency",
    roi_automation_breakdown: "Automation Breakdown",
    quality_title: "Quality & Anomalies",
    mapping_title: "AI Mapping Engine",
    settings_title: "Settings",
    process: "Process",
    view: "View",
    rows: "rows",
    cols: "cols",
    issues: "issues",
  },
  de: {
    sidebar_brand: "CareTwin",
    sidebar_subtitle: "Offline-Intelligenz",
    nav_overview: "Übersicht",
    nav_sources: "Datenquellen",
    nav_mapping: "KI-Zuordnung",
    nav_quality: "Qualität & Anomalien",
    nav_cases: "Einheitliche Fälle",
    nav_roi: "Geschäftsauswirkungen",
    nav_settings: "Einstellungen",
    search_placeholder: "Datensätze suchen...",
    overview_title: "Intelligente Gesundheitsdaten-Zuordnung",
    upload_title: "Dateien hochladen",
    upload_drag: "Dateien hierher ziehen",
    upload_formats: "CSV, XLSX, TXT, PDF, DOCX — mehrere Dateien unterstützt",
    uploading: "Hochladen...",
    no_files: "Noch keine Dateien hochgeladen",
    metric_quality: "Globale Datenqualität",
    metric_files: "Verarbeitete Dateien",
    metric_anomalies: "Erkannte Anomalien",
    metric_confidence: "KI-Zuordnungsvertrauen",
    files_processed: "Dateien verarbeitet",
    total_rows: "Gesamtzeilen",
    critical: "kritisch",
    semantic_engine: "Semantische Zuordnungs-Engine",
    data_axes: "Datenachsen & Vollständigkeit",
    recent_issues: "Aktuelle Qualitätsprobleme",
    no_issues: "Keine Probleme erkannt.",
    ready: "BEREIT",
    pending: "AUSSTEHEND",
    cases_title: "Einheitliche Patientenfälle",
    cases_search: "Fall- oder Patienten-ID suchen...",
    cases_rebuild: "Fälle neu erstellen",
    cases_building: "Wird erstellt…",
    cases_select: "Wählen Sie einen Fall aus",
    cases_select_sub: "Verarbeitete Dateien werden durch kanonische Patienten- und Fall-IDs verknüpft",
    cases_no_found: "Keine Fälle gefunden. Dateien verarbeiten und Fälle neu erstellen.",
    trust_score: "Vertrauenswert",
    case_id: "Fall-ID",
    patient: "Patient",
    nursing_docs: "Pflegedokumentation",
    lab_results: "Laborergebnisse",
    medication: "Medikation",
    icd_ops: "ICD / OPS Codes",
    epa_assessment: "EPA (Geriatrische Bewertung)",
    device_sensor: "Geräte- / Sensordaten",
    roi_title: "Geschäftsauswirkungen & ROI",
    roi_dach_market: "DACH-Gesundheitsmarkt",
    roi_total_impact: "Gesamte prognostizierte Auswirkung",
    roi_annual_savings: "Jährliche Einsparungen über",
    roi_current_metrics: "Aktuelle Sitzungsmetriken",
    roi_automation_rate: "Automatisierungsrate",
    roi_hours_saved: "Eingesparte Stunden",
    roi_cost_saved: "Eingesparte Kosten",
    roi_quality_caught: "Qualitätsprobleme erkannt",
    roi_projection: "Jährliche DACH-Prognose",
    roi_operational: "Betriebliche Einsparungen",
    roi_clinical: "Klinische Auswirkungen",
    roi_market: "Markteffizienz",
    roi_automation_breakdown: "Automatisierungsübersicht",
    quality_title: "Qualität & Anomalien",
    mapping_title: "KI-Zuordnungs-Engine",
    settings_title: "Einstellungen",
    process: "Verarbeiten",
    view: "Ansehen",
    rows: "Zeilen",
    cols: "Spalten",
    issues: "Probleme",
  },
  es: {
    sidebar_brand: "CareTwin",
    sidebar_subtitle: "Inteligencia Offline",
    nav_overview: "Vista General",
    nav_sources: "Fuentes de Datos",
    nav_mapping: "Mapeo IA",
    nav_quality: "Calidad y Anomalías",
    nav_cases: "Casos Unificados",
    nav_roi: "Impacto de Negocio",
    nav_settings: "Configuración",
    search_placeholder: "Buscar registros...",
    overview_title: "Mapeo Inteligente de Datos de Salud",
    upload_title: "Subir Archivos de Datos",
    upload_drag: "Arrastra y suelta archivos aquí",
    upload_formats: "CSV, XLSX, TXT, PDF, DOCX — múltiples archivos soportados",
    uploading: "Subiendo...",
    no_files: "Aún no se han subido archivos",
    metric_quality: "Calidad Global de Datos",
    metric_files: "Archivos Procesados",
    metric_anomalies: "Anomalías Detectadas",
    metric_confidence: "Confianza del Mapeo IA",
    files_processed: "archivos procesados",
    total_rows: "filas totales",
    critical: "críticas",
    semantic_engine: "Motor de mapeo semántico",
    data_axes: "Ejes de Datos y Completitud",
    recent_issues: "Problemas de Calidad Recientes",
    no_issues: "No se detectaron problemas.",
    ready: "LISTO",
    pending: "PENDIENTE",
    cases_title: "Casos de Pacientes Unificados",
    cases_search: "Buscar caso o ID de paciente...",
    cases_rebuild: "Reconstruir Casos",
    cases_building: "Construyendo…",
    cases_select: "Seleccione un caso para ver detalles",
    cases_select_sub: "Los archivos procesados se vinculan por identificadores canónicos de paciente y caso",
    cases_no_found: "No se encontraron casos. Procese archivos y reconstruya casos.",
    trust_score: "Puntuación de Confianza",
    case_id: "ID del Caso",
    patient: "Paciente",
    nursing_docs: "Documentación de Enfermería",
    lab_results: "Resultados de Laboratorio",
    medication: "Medicación",
    icd_ops: "Códigos ICD / OPS",
    epa_assessment: "EPA (Evaluación Geriátrica)",
    device_sensor: "Datos de Dispositivos / Sensores",
    roi_title: "Impacto de Negocio & ROI",
    roi_dach_market: "Mercado Sanitario DACH",
    roi_total_impact: "Impacto Total Proyectado",
    roi_annual_savings: "Ahorros anuales en",
    roi_current_metrics: "Métricas de la Sesión Actual",
    roi_automation_rate: "Tasa de Automatización",
    roi_hours_saved: "Horas Ahorradas",
    roi_cost_saved: "Costo Ahorrado",
    roi_quality_caught: "Problemas de Calidad Detectados",
    roi_projection: "Proyección Anual DACH",
    roi_operational: "Ahorros Operacionales",
    roi_clinical: "Impacto Clínico",
    roi_market: "Eficiencia de Mercado",
    roi_automation_breakdown: "Desglose de Automatización",
    quality_title: "Calidad y Anomalías",
    mapping_title: "Motor de Mapeo IA",
    settings_title: "Configuración",
    process: "Procesar",
    view: "Ver",
    rows: "filas",
    cols: "columnas",
    issues: "problemas",
  },
};

export default translations;
