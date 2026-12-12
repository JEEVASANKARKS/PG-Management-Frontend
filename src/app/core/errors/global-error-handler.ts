import { ErrorHandler, Injectable, inject } from '@angular/core';

import { Logger } from './logger';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly logger = inject(Logger);

  handleError(error: unknown): void {
    if (error instanceof Error) this.logger.error(error.message, { name: error.name });
    else this.logger.error('Unexpected application error');
  }
}
