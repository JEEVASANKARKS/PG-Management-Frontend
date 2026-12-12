import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { GlobalErrorHandler } from '@core/errors';
import { routes } from './app.routes';
import { environment } from '@env/environment';
import { provideMockApi } from '@mocks/http/provide-mock-api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    ...(environment.demoMode ? [provideMockApi(true)] : []),
  ]
};
