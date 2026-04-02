import {
  ApplicationConfig,
  provideZoneChangeDetection,
  provideAppInitializer,
  inject,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import {
  provideHttpClient,
  withInterceptors,
  withFetch,
} from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { provideNgxStripe } from 'ngx-stripe';
import { provideKeycloakConfig } from './core/auth/keycloak.config';
import { authInterceptor } from './core/auth/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthService } from './core/auth/auth.service';
import { routes } from './app.routes';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions()),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, errorInterceptor])
    ),
    provideKeycloakConfig(),
    provideNgxStripe(environment.stripePublicKey),
    provideAppInitializer(async () => {
      const keycloak = inject(Keycloak);
      const authService = inject(AuthService);
      if (keycloak.authenticated) {
        await authService.syncUser();
      }
    }),
  ],
};
