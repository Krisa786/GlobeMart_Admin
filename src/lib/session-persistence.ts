/**
 * Session Persistence Utilities
 * Handles session state persistence across page refreshes and browser sessions
 */

interface SessionState {
  isAuthenticated: boolean;
  lastChecked: number;
  user?: {
    uuid: string;
    email: string;
    full_name: string;
    roles: string[];
  };
}

const SESSION_STORAGE_KEY = 'globemart_admin_session';

export class SessionPersistence {
  /**
   * Save session state to localStorage
   */
  static saveSession(state: SessionState): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
        ...state,
        lastSaved: Date.now(),
      }));
    } catch (error) {
      console.warn('Failed to save session state:', error);
    }
  }

  /**
   * Load session state from localStorage
   */
  static loadSession(): SessionState | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const stored = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!stored) return null;
      
      const session = JSON.parse(stored);
      
      // Check if session is not too old (max 24 hours)
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours
      if (session.lastSaved && Date.now() - session.lastSaved > maxAge) {
        this.clearSession();
        return null;
      }
      
      // Validate session structure
      if (!session.isAuthenticated || !session.user || !session.user.uuid) {
        this.clearSession();
        return null;
      }
      
      return session;
    } catch (error) {
      console.warn('Failed to load session state:', error);
      this.clearSession();
      return null;
    }
  }

  /**
   * Clear session state from localStorage
   */
  static clearSession(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear session state:', error);
    }
  }

  /**
   * Check if we have a valid cached session
   */
  static hasValidSession(): boolean {
    const session = this.loadSession();
    return session?.isAuthenticated === true;
  }

  /**
   * Get session age in milliseconds
   */
  static getSessionAge(): number {
    const session = this.loadSession();
    if (!session?.lastSaved) return Infinity;
    return Date.now() - session.lastSaved;
  }
}
