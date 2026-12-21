import { Injectable } from '@nestjs/common';

import { LogLevel, NormalizedLog } from './log-analyzer.types';

@Injectable()
export class LogParserService {
  parse(rawLogs: string): NormalizedLog[] {
    return rawLogs
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => this.parseLine(line));
  }

  private parseLine(raw: string): NormalizedLog {
    const content = raw.replace(/^\S+\s+\d{1,2},\s+\d{4}\s+@\s+\S+\s+/, '');

    const jsonStart = content.indexOf('{');
    if (jsonStart >= 0) {
      try {
        const value = JSON.parse(content.slice(jsonStart)) as Record<
          string,
          unknown
        >;
        return {
          timestamp: this.stringValue(value['@timestamp']),
          level: this.toLevel(value['log.level'] ?? value.level),
          logger: this.stringValue(value['log.logger'] ?? value.logger),
          message: this.stringValue(value.message) ?? content,
          raw,
        };
      } catch {
        // Continue with the plain-text parser when the JSON fragment is malformed.
      }
    }

    const plainMatch = content.match(
      /^(?<timestamp>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z):?\s*(?:\[(?<logger>[^\]]+)\])?\s*(?<message>.*)$/,
    );

    if (plainMatch?.groups) {
      return {
        timestamp: plainMatch.groups['timestamp'],
        level: this.toLevelFromMessage(plainMatch.groups['message']),
        logger: plainMatch.groups['logger'],
        message: plainMatch.groups['message'],
        raw,
      };
    }

    return {
      level: this.toLevelFromMessage(content),
      message: content,
      raw,
    };
  }

  private toLevel(value: unknown): LogLevel {
    const level = this.stringValue(value)?.toUpperCase();
    if (
      level === 'ERROR' ||
      level === 'WARN' ||
      level === 'INFO' ||
      level === 'DEBUG'
    )
      return level;
    return 'UNKNOWN';
  }

  private toLevelFromMessage(message: string): LogLevel {
    if (/\b(error|exception|failed|failure|refused)\b/i.test(message))
      return 'ERROR';
    if (/\b(warn|warning)\b/i.test(message)) return 'WARN';
    if (/\b(debug)\b/i.test(message)) return 'DEBUG';
    return 'INFO';
  }

  private stringValue(value: unknown): string | undefined {
    return typeof value === 'string' ? value : undefined;
  }
}
