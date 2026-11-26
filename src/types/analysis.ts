
export interface FileAnalysisKeyword {
  term: string;
  explanation: string;
  severity: string;
  category: string;
}

export interface AnalysisSummary {
  findings: string;
  recommendations: string;
  isValidReport: boolean;
}

// Add more specific types for report validation
export interface ValidationResult {
  isValid: boolean;
  message: string;
}

// Add a type for different medical data that can be extracted
export interface MedicalReportData {
  patientAge?: number;
  testDate?: string;
  reportType?: string;
  fileType: string;
}
