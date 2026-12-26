export interface DevToolkitConfig {
  apiBaseUrl: string;
  keycloakUrl: string;
  keycloakRealm: string;
  keycloakClientId: string;
}

declare global {
  interface Window {
    __DEVTOOLKIT_CONFIG__?: Partial<DevToolkitConfig>;
  }
}

export function getAppConfig(): DevToolkitConfig {
  const runtime =
    typeof window !== 'undefined' ? window.__DEVTOOLKIT_CONFIG__ : undefined;

  return {
    apiBaseUrl: runtime?.apiBaseUrl ?? 'http://localhost:3000/api',
    keycloakUrl: runtime?.keycloakUrl ?? 'http://localhost:8082',
    keycloakRealm: runtime?.keycloakRealm ?? 'devtoolkit',
    keycloakClientId: runtime?.keycloakClientId ?? 'devtoolkit-web',
  };
}
