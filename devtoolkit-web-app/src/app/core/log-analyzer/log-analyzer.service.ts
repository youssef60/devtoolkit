import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';

import { getAppConfig } from '../app-config';

export interface NormalizedLog {
  timestamp?: string;
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG' | 'UNKNOWN';
  logger?: string;
  message: string;
  raw: string;
}

export interface LogAnalysis {
  summary: string;
  severity: string;
  rootCauses: string[];
  impact: string[];
  debuggingSteps: string[];
  errorCodes: string[];
  repeatedErrors: string[];
  confidence: string;
}

export interface LogAnalysisResponse {
  logs: NormalizedLog[];
  counts: { total: number; errors: number; warnings: number; info: number; debug: number };
  analysis: LogAnalysis;
}

@Injectable({ providedIn: 'root' })
export class LogAnalyzerService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${getAppConfig().apiBaseUrl}/log-analyzer/analyze`;

  analyze(logs: string, service?: string, environment?: string): Observable<LogAnalysisResponse> {
    return this.http
      .post<LogAnalysisResponse>(this.apiUrl, { logs, service, environment })
      .pipe(timeout({ each: 20_000 }));
  }
}
