import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';

export type SqlAssistantTask =
  | 'explain'
  | 'generate'
  | 'optimize'
  | 'postgres-error'
  | 'typeorm';

export interface SqlAssistantResponse {
  task: SqlAssistantTask;
  summary: string;
  generatedSql: string;
  explanation: string[];
  suggestions: string[];
  typeormExample: string;
  warnings: string[];
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

@Injectable({ providedIn: 'root' })
export class SqlAssistantService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/sql-assistant/assist';

  assist(
    task: SqlAssistantTask,
    input: string,
    schema?: string,
    database?: string,
  ): Observable<SqlAssistantResponse> {
    return this.http
      .post<SqlAssistantResponse>(this.apiUrl, { task, input, schema, database })
      .pipe(timeout({ each: 20_000 }));
  }
}
