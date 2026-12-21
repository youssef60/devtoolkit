import { SqlAssistantTask } from './dto/assist-sql.dto';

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
