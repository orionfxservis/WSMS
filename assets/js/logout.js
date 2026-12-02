/**
 * Logout functionality
 * Destroys PHP session via API and clears UI-related localStorage.
 * In Demo Mode, removes ALL dummy operational data and session keys stored in Chrome.
 */
async function logout() {
  const isDemoMode =
    typeof localStorage !== 'undefined' &&
    localStorage.getItem('wsms_demo_mode') === 'true';

  if (!isDemoMode) {
    try {
      // Call API logout endpoint to destroy PHP session on server
      await fetch('/wsms/api/auth.php?action=logout', {
        method: 'POST',
        credentials: 'include' // CRITICAL: Include cookies to destroy PHP session
      }).catch(() => {
        // Ignore errors - continue with client-side cleanup
      });
    } catch (error) {
      // Ignore errors - continue with client-side cleanup
      console.error('Logout API call failed:', error);
    }
  }

  if (isDemoMode) {
    // Wipe all temporary visitor/demo dummy data stored in Chrome while preserving site config
    const preservedKeys = new Set([
      'wsms_site_content_v1',
      'wsms_super_auth_config_v1',
      'wsms_admin_theme',
    ]);
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && !preservedKeys.has(key)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch (e) {}

    try {
      sessionStorage.clear();
    } catch (e) {}
  } else {
    // Clear UI-related localStorage
    localStorage.removeItem('userName');
    localStorage.removeItem('userImage');
    localStorage.removeItem('userDP');
    localStorage.removeItem('username');

    // Clear session storage keys
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userStatus');
    localStorage.removeItem('user_id');
    localStorage.removeItem('crm_session');
    localStorage.removeItem('wsms_super_session_v1');
    localStorage.removeItem('wsms_admin_logged_in');
    localStorage.removeItem('wsms_admin_user');
    localStorage.removeItem('wsms_demo_mode');
  }

  // Redirect to login page
  window.location.href = '../index.html';
}

// Auto-execute if this script is loaded directly
if (typeof window !== 'undefined') {
  window.logout = logout;
}
