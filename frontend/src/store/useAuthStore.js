/**
 * Zustand auth store — manages access token, refresh token, and current user.
 * Uses localStorage for token persistence across page reloads.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            accessToken: localStorage.getItem("access_token") ?? null,
            refreshToken: localStorage.getItem("refresh_token") ?? null,
            isAuthenticated: !!localStorage.getItem("access_token"),

            setTokens: ({ access, refresh }) => {
                localStorage.setItem("access_token", access);
                if (refresh) localStorage.setItem("refresh_token", refresh);
                set({
                    accessToken: access,
                    refreshToken: refresh ?? get().refreshToken,
                    isAuthenticated: true,
                });
            },

            setUser: (user) => set({ user }),

            login: ({ access, refresh, user }) => {
                localStorage.setItem("access_token", access);
                localStorage.setItem("refresh_token", refresh);
                set({
                    accessToken: access,
                    refreshToken: refresh,
                    user,
                    isAuthenticated: true,
                });
            },

            logout: () => {
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");
                set({
                    accessToken: null,
                    refreshToken: null,
                    user: null,
                    isAuthenticated: false,
                });
            },
        }),
        {
            name: "dualkhata-auth",
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);

export default useAuthStore;
