export type LogLevel = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG' | 'UNKNOWN';

export interface NormalizedLog {
  timestamp?: string;
  level: LogLevel;
  logger?: string;
  message: string;
  raw: string;
}

export interface LogAnalysisResult {
  summary: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  rootCauses: string[];
  impact: string[];
  debuggingSteps: string[];
  errorCodes: string[];
  repeatedErrors: string[];
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface LogAnalysisResponse {
  logs: NormalizedLog[];
  counts: {
    total: number;
    errors: number;
    warnings: number;
    info: number;
    debug: number;
  };
  analysis: LogAnalysisResult;
}
