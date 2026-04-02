import { provideKeycloak, withAutoRefreshToken } from 'keycloak-angular';
import { environment } from '../../../environments/environment';

export function provideKeycloakConfig() {
  return provideKeycloak({
    config: {
      url: environment.keycloakUrl,
      realm: environment.keycloakRealm,
      clientId: environment.keycloakClientId,
    },
    initOptions: {
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri:
        window.location.origin + '/silent-check-sso.html',
      checkLoginIframe: false,
    },
    features: [
      withAutoRefreshToken({
        sessionTimeout: 300000,
        onInactivityTimeout: 'logout',
      }),
    ],
  });
}
