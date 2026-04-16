import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL,
  realm: import.meta.env.VITE_KEYCLOAK_REALM,
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
});

function resolveAuthRedirectUri(): string {
  const configuredRedirectUri = import.meta.env.VITE_KEYCLOAK_REDIRECT_URI?.trim();

  if (!configuredRedirectUri) {
    return `${window.location.origin}/`;
  }

  const resolvedRedirectUri = /^https?:\/\//i.test(configuredRedirectUri)
    ? configuredRedirectUri
    : `${window.location.origin}${configuredRedirectUri.startsWith('/') ? configuredRedirectUri : `/${configuredRedirectUri}`}`;

  return resolvedRedirectUri.split('#')[0];
}

export default keycloak;
export { resolveAuthRedirectUri };