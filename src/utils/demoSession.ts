export const DEMO_MODE_KEY = 'wsms_demo_mode';

const PRESERVED_SITE_KEYS = new Set<string>([
  'wsms_site_content_v1',
  'wsms_super_auth_config_v1',
  'wsms_admin_theme',
]);

export function isDemoModeActive(): boolean {
  try {
    return localStorage.getItem(DEMO_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Removes all visitor/demo operational data and session keys stored in Chrome,
 * while preserving website configuration and Super Admin settings.
 */
export function clearAllDemoBrowserData(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && !PRESERVED_SITE_KEYS.has(key)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch {
    // ignore storage errors
  }

  try {
    sessionStorage.clear();
  } catch {
    // ignore storage errors
  }
}

/**
 * Starts a clean temporary visitor Demo session stored only in Chrome.
 * Does NOT grant Super Admin rights and removes all entered dummy data on signout.
 */
export function startDemoVisitorSession(): void {
  clearAllDemoBrowserData();
  try {
    localStorage.setItem(DEMO_MODE_KEY, 'true');
    localStorage.setItem('loggedIn', 'true');
    localStorage.setItem('userRole', 'supplier');
    localStorage.setItem('userEmail', 'demo@wsms.pk');
    localStorage.setItem('userName', 'Demo Visitor');
    localStorage.setItem('userStatus', 'active');
  } catch {
    // ignore storage errors
  }
}
