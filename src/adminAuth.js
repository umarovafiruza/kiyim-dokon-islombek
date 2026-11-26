const AUTH_STORAGE_KEY = 'app_admin_session';

class AdminAuthService {
  constructor() {
    this.session = this.loadSession();
    this.subscribers = [];
  }

  loadSession() {
    try {
      const stored = sessionStorage.getItem(AUTH_STORAGE_KEY) || localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Admin auth session load error:', e);
    }
    return null;
  }

  isAuthenticated() {
    return !!(this.session && this.session.token);
  }

  getUser() {
    return this.session ? this.session.user : null;
  }

  login(username, password) {
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    // Default admin credentials
    if ((cleanUser === 'admin' || cleanUser === 'manager') && cleanPass === 'admin2026') {
      const session = {
        token: `adm-token-${Date.now()}-${Math.random().toString(36).substring(2)}`,
        user: {
          username: cleanUser,
          role: cleanUser === 'admin' ? 'superadmin' : 'manager',
          fullName: cleanUser === 'admin' ? 'Bosh Administrator' : 'Do‘kon Menejeri'
        },
        loginTime: new Date().toISOString()
      };

      this.session = session;
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      this.notify(true);
      return { success: true, user: session.user };
    }

    return {
      success: false,
      error: 'Login yoki parol noto‘g‘ri! (Test: admin / admin2026)'
    };
  }

  logout() {
    this.session = null;
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    this.notify(false);
  }

  subscribe(callback) {
    if (typeof callback === 'function') {
      this.subscribers.push(callback);
    }
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  notify(isAuth) {
    for (const cb of this.subscribers) {
      cb(isAuth, this.session);
    }
  }
}

export const adminAuth = new AdminAuthService();
