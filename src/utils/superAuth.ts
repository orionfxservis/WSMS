export const SUPER_SESSION_KEY = 'wsms_super_session_v1';
export const SUPER_AUTH_KEY = 'wsms_super_auth_config_v1';

export interface SuperAuthConfig {
  email: string;
  password: string;
  name: string;
}

export const DEFAULT_SUPER_AUTH: SuperAuthConfig = {
  email: 'wsms@orionfx.net',
  password: 'SuperAdmin2026!',
  name: 'Super Admin',
};

export function loadSuperAuth(): SuperAuthConfig {
  try {
    const raw = localStorage.getItem(SUPER_AUTH_KEY);
    if (!raw) return DEFAULT_SUPER_AUTH;
    const parsed = JSON.parse(raw);
    const storedEmail =
      parsed.email === 'super@wsms.pk' || parsed.email === 'admin@wsms.pk'
        ? DEFAULT_SUPER_AUTH.email
        : parsed.email;
    return {
      email: storedEmail || DEFAULT_SUPER_AUTH.email,
      password: parsed.password || DEFAULT_SUPER_AUTH.password,
      name: parsed.name || DEFAULT_SUPER_AUTH.name,
    };
  } catch {
    return DEFAULT_SUPER_AUTH;
  }
}

export function saveSuperAuth(config: SuperAuthConfig): void {
  try {
    localStorage.setItem(SUPER_AUTH_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

export function isSuperAdminEmail(email: string): boolean {
  const entered = email.trim().toLowerCase();
  if (!entered) return false;
  const configured = loadSuperAuth().email.trim().toLowerCase();
  return entered === configured || entered === 'wsms@orionfx.net';
}

export function verifySuperAdminCredentials(
  email: string,
  password: string
): { valid: boolean; config: SuperAuthConfig } {
  const config = loadSuperAuth();
  const enteredEmail = email.trim().toLowerCase();
  const configuredEmail = config.email.trim().toLowerCase();
  const emailMatches =
    enteredEmail === configuredEmail || enteredEmail === 'wsms@orionfx.net';
  const passwordMatches = password === config.password;
  return {
    valid: emailMatches && passwordMatches,
    config,
  };
}

export function activateSuperAdminSession(config?: SuperAuthConfig): void {
  const activeConfig = config || loadSuperAuth();
  try {
    localStorage.setItem(SUPER_SESSION_KEY, 'active');
    localStorage.setItem('wsms_admin_logged_in', 'true');
    localStorage.setItem(
      'wsms_admin_user',
      JSON.stringify({
        name: activeConfig.name || 'Super Admin',
        email: activeConfig.email,
        role: 'superadmin',
      })
    );
    localStorage.setItem('loggedIn', 'true');
    localStorage.setItem('userRole', 'super_admin');
    localStorage.setItem('userEmail', activeConfig.email);
    localStorage.setItem('userName', activeConfig.name || 'Super Admin');
    localStorage.setItem('userStatus', 'active');
  } catch {
    // ignore storage errors
  }
}

export function clearSuperAdminSession(): void {
  try {
    localStorage.removeItem(SUPER_SESSION_KEY);
    localStorage.removeItem('wsms_admin_logged_in');
    localStorage.removeItem('wsms_admin_user');
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('userStatus');
  } catch {
    // ignore storage errors
  }
}

export function hasActiveSuperAdminSession(): boolean {
  try {
    return (
      localStorage.getItem(SUPER_SESSION_KEY) === 'active' ||
      (localStorage.getItem('loggedIn') === 'true' &&
        localStorage.getItem('userRole') === 'super_admin')
    );
  } catch {
    return false;
  }
}
