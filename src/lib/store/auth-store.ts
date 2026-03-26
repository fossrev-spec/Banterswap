import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name: string | null;
  phone?: string | null;
  location?: string | null;
  avatar?: string | null;
  role: 'user' | 'admin';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      _hasHydrated: false,
      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
      login: (user, token) => set({ 
        user, 
        token, 
        isAuthenticated: true, 
        _hasHydrated: true 
      }),
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        // Also clear cookies by calling logout API
        if (typeof window !== 'undefined') {
          fetch('/api/auth/logout', { method: 'POST' });
        }
      },
    }),
    {
      name: 'banterswap-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

// Admin auth store
interface AdminState {
  admin: User | null;
  token: string | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setAdmin: (admin: User | null) => void;
  setToken: (token: string | null) => void;
  login: (admin: User, token: string) => void;
  logout: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,
      _hasHydrated: false,
      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),
      setAdmin: (admin) => set({ admin, isAuthenticated: !!admin }),
      setToken: (token) => set({ token }),
      login: (admin, token) => set({ 
        admin, 
        token, 
        isAuthenticated: true,
        _hasHydrated: true 
      }),
      logout: () => {
        set({ admin: null, token: null, isAuthenticated: false });
        if (typeof window !== 'undefined') {
          fetch('/api/auth/logout', { method: 'POST' });
        }
      },
    }),
    {
      name: 'banterswap-admin-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        admin: state.admin,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
