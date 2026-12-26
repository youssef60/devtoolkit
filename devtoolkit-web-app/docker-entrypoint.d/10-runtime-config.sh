#!/bin/sh
set -eu

cat > /usr/share/nginx/html/runtime-config.js <<EOF
window.__DEVTOOLKIT_CONFIG__ = {
  apiBaseUrl: '${API_BASE_URL:-/api}',
  keycloakUrl: '${KEYCLOAK_URL:-http://localhost:8082}',
  keycloakRealm: '${KEYCLOAK_REALM:-devtoolkit}',
  keycloakClientId: '${KEYCLOAK_CLIENT_ID:-devtoolkit-web}'
};
EOF
