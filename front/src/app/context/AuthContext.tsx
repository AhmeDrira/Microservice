import { createContext, useContext, useMemo, useEffect, useState, ReactNode } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import type { KeycloakTokenParsed } from 'keycloak-js';

export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface TokenWithRoles extends KeycloakTokenParsed {
  email?: string;
  preferred_username?: string;
  given_name?: string;
  family_name?: string;
  name?: string;
  realm_access?: {
    roles?: string[];
  };
  resource_access?: Record<string, { roles?: string[] }>;
}

const USER_SERVICE_URL = import.meta.env.VITE_USER_SERVICE_URL ?? '/api';
const PROFILE_SYNC_MAX_ATTEMPTS = 3;
const PROFILE_SYNC_RETRY_DELAY_MS = 1500;

function resolveLogoutRedirectUri(): string {
  const configuredLogoutRedirectUri = import.meta.env.VITE_KEYCLOAK_LOGOUT_REDIRECT_URI?.trim();

  if (!configuredLogoutRedirectUri) {
    return `${window.location.origin}/`;
  }

  if (/^https?:\/\//i.test(configuredLogoutRedirectUri)) {
    return configuredLogoutRedirectUri;
  }

  const normalizedPath = configuredLogoutRedirectUri.startsWith('/')
    ? configuredLogoutRedirectUri
    : `/${configuredLogoutRedirectUri}`;

  return `${window.location.origin}${normalizedPath}`;
}

function extractRoles(token: TokenWithRoles): string[] {
  const realmRoles = token.realm_access?.roles ?? [];
  const resourceRoles = Object.values(token.resource_access ?? {}).flatMap((resource) => resource.roles ?? []);
  return [...new Set([...realmRoles, ...resourceRoles])];
}

function resolveRole(roles: string[]): UserRole {
  const isAdmin = roles.some((role) => {
    const normalizedRole = role.toUpperCase();
    return normalizedRole === 'ADMIN' || normalizedRole.endsWith('_ADMIN') || normalizedRole.endsWith(':ADMIN');
  });

  return isAdmin ? 'admin' : 'student';
}

function buildUser(token: TokenWithRoles, fallbackId: string): User {
  const roles = extractRoles(token);
  const fullName = token.name ?? [token.given_name, token.family_name].filter(Boolean).join(' ').trim();

  return {
    id: token.sub ?? fallbackId,
    email: token.email ?? token.preferred_username ?? 'unknown@example.com',
    name: fullName || token.preferred_username || token.email || 'User',
    role: resolveRole(roles),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { keycloak, initialized } = useKeycloak();
  const [isSyncingProfile, setIsSyncingProfile] = useState(false);
  const [lastSyncedUserId, setLastSyncedUserId] = useState<string | null>(null);
  const [profileSyncAttempt, setProfileSyncAttempt] = useState(0);

  const user = useMemo(() => {
    if (!initialized || !keycloak.authenticated || !keycloak.tokenParsed) {
      return null;
    }

    return buildUser(keycloak.tokenParsed as TokenWithRoles, keycloak.subject ?? 'keycloak-user');
  }, [initialized, keycloak.authenticated, keycloak.tokenParsed, keycloak.subject]);

  useEffect(() => {
    if (!keycloak.authenticated) {
      setLastSyncedUserId(null);
      setProfileSyncAttempt(0);
    }
  }, [keycloak.authenticated]);

  useEffect(() => {
    if (!initialized || !keycloak.authenticated || !keycloak.token || !user) {
      return;
    }

    if (lastSyncedUserId === user.id) {
      return;
    }

    if (profileSyncAttempt >= PROFILE_SYNC_MAX_ATTEMPTS) {
      return;
    }

    let isCancelled = false;
    let retryTimeoutId: ReturnType<typeof window.setTimeout> | null = null;

    const syncProfile = async () => {
      setIsSyncingProfile(true);

      const token = keycloak.tokenParsed as TokenWithRoles;

      const payload = {
        firstName: token.given_name,
        lastName: token.family_name,
        role: resolveRole(extractRoles(token)) === 'admin' ? 'ADMIN' : 'STUDENT',
      };

      try {
        const response = await fetch(`${USER_SERVICE_URL}/users/profile`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${keycloak.token}`,
          },
          body: JSON.stringify(payload),
        });

        // Non-blocking: ignore profile conflicts and continue app flow.
        if (!response.ok && response.status !== 409) {
          const errorBody = (await response.text().catch(() => '')).trim();

          if (response.status === 403) {
            console.warn(
              'Profile synchronization forbidden (403). Check API gateway security (CSRF/authorization).',
              errorBody || '(empty response body)',
            );
          } else {
            console.warn(
              'Profile synchronization returned status:',
              response.status,
              errorBody || '(empty response body)',
            );
          }
          return false;
        }

        if (response.ok || response.status === 409) {
          if (!isCancelled) {
            setLastSyncedUserId(user.id);
            setProfileSyncAttempt(0);
          }
          return true;
        }

        return false;
      } catch (error) {
        // Non-blocking by design: authentication stays valid even if sync fails.
        console.warn('Profile synchronization failed:', error);
        return false;
      } finally {
        if (!isCancelled) {
          setIsSyncingProfile(false);
        }
      }
    };

    void syncProfile().then((didSync) => {
      if (didSync || isCancelled) {
        return;
      }

      const hasRemainingAttempts = profileSyncAttempt + 1 < PROFILE_SYNC_MAX_ATTEMPTS;
      if (!hasRemainingAttempts) {
        console.warn('Profile synchronization failed after all retry attempts.');
        return;
      }

      retryTimeoutId = window.setTimeout(() => {
        setProfileSyncAttempt((currentAttempt) => currentAttempt + 1);
      }, PROFILE_SYNC_RETRY_DELAY_MS);
    });

    return () => {
      isCancelled = true;
      if (retryTimeoutId) {
        window.clearTimeout(retryTimeoutId);
      }
    };
  }, [initialized, keycloak.authenticated, keycloak.token, user, lastSyncedUserId, profileSyncAttempt]);

  const logout = () => {
    void keycloak.logout({ redirectUri: resolveLogoutRedirectUri() });
  };

  const isLoading = !initialized || isSyncingProfile;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!keycloak.authenticated,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}