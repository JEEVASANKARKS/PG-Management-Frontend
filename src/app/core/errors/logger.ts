import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Logger {
  info(message: string, context?: Record<string, unknown>): void { this.write('info', message, context); }
  warn(message: string, context?: Record<string, unknown>): void { this.write('warn', message, context); }
  error(message: string, context?: Record<string, unknown>): void { this.write('error', message, context); }

  private write(level: 'info' | 'warn' | 'error', message: string, context?: Record<string, unknown>): void {
    const payload = context ? ` ${JSON.stringify(context)}` : '';
    if (level === 'error') console.error(`[pgm] ${message}${payload}`);
    else if (level === 'warn') console.warn(`[pgm] ${message}${payload}`);
    else console.info(`[pgm] ${message}${payload}`);
  }
}
