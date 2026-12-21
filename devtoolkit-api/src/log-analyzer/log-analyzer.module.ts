import { Module } from '@nestjs/common';

import { LogAnalyzerController } from './log-analyzer.controller';
import { LogAnalyzerService } from './log-analyzer.service';
import { LogParserService } from './log-parser.service';

@Module({
  controllers: [LogAnalyzerController],
  providers: [LogAnalyzerService, LogParserService],
})
export class LogAnalyzerModule {}
