import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { withComponentInputBinding } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { withInterceptors } from '@angular/common/http';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { routes } from './app.routes';
import { catchError } from 'rxjs';
import { UserService } from './Service/user.service';
import { of } from 'rxjs';
import { provideAppInitializer } from '@angular/core';
import { inject } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
        provideAppInitializer(() => {
      const auth = inject(UserService);
      return auth.refresh().pipe(catchError(() => of(null)));
    }),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([AuthInterceptor, errorInterceptor]))
  ]
};
