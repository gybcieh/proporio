import axios from "axios";
import { goto } from "$app/navigation";
import { base } from "$app/paths";
import type { User } from "$lib/helpers/user";
import { writable } from "svelte/store";

export type AuthStore = {
    user: User | null;
    isAuthenticated: boolean;
}

export const authStore = writable<AuthStore>({
    user: null,
    isAuthenticated: false
});

export function setUser(user: User) {
    authStore.set({
        user,
        isAuthenticated: true
    });
}

export function login(email:string, password:string){
    const api_url = import.meta.env.VITE_API_URL;
    return axios.post(`${api_url}/api/login`, { login: email, password })
        .then(response => {
            const user = response.data.data;
            const session_token = response.data.session_token;
            setUser(user);
            localStorage.setItem('uid', user.id);
            localStorage.setItem('session_token', session_token);
            goto(`${base}/`);
            return { user };
        })
        .catch(error => {
            console.error("Login failed:", error);
            return { error: error.response?.data?.message || error.message };
        });
}

export function validate_session(session_token:string){
    const api_url = import.meta.env.VITE_API_URL;
    return axios.post(`${api_url}/api/validate_session`, { session_token })
        .then(response => {
            const user = response.data.data;
            setUser(user);
            goto(`${base}/`);
            return { user };
        })
        .catch(error => {
            console.error("Login failed:", error);
            goto(`${base}/login`);
            return { error: error.response?.data?.message || error.message };
        });
}

export function validate_session_on_game_menu(){
    const api_url = import.meta.env.VITE_API_URL;
    const session_token = localStorage.getItem('session_token');
    if(!session_token){
        goto(`${base}/login`);
        return { error: "No session token found" };
    }
    return axios.post(`${api_url}/api/validate_session`, { session_token })
        .then(response => {
            const user = response.data.data;
            setUser(user);
            return true;
        })
        .catch(error => {
            console.error("Login failed:", error);
            goto(`${base}/login`);
            return { error: error.response?.data?.message || error.message };
        });
}

export function logout() {
    const api_url = import.meta.env.VITE_API_URL;
    const uid = localStorage.getItem('uid');
    if (!uid) {
        goto(`${base}/login`);
        return { error: "No user ID found" };
    }

    return axios.post(`${api_url}/api/logout/${uid}`)
        .then(response => {
            authStore.set({
                user: null,
                isAuthenticated: false
            });
            localStorage.removeItem('uid');
            localStorage.removeItem('session_token');
            goto(`${base}/login`);
            return { success: true };
        })
        .catch(error => {
            console.error("Logout failed:", error);
            return { error: error.response?.data?.message || error.message };
        });
}
