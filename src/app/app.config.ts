import { ApplicationConfig, ErrorHandler, importProvidersFrom, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { DialogModule } from '@angular/cdk/dialog';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { GlobalErrorHandler } from '@core/errors';
import { routes } from './app.routes';
import { environment } from '@env/environment';
import { provideMockApi } from '@mocks/http/provide-mock-api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    importProvidersFrom(DialogModule),
    provideRouter(routes, withComponentInputBinding()),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    ...(environment.demoMode ? [provideMockApi(true)] : []),
  ]
};
