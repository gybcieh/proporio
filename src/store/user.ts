import type { User } from "../lib/helpers/user";
import { setUser } from "./auth";
import axios from "axios";
import { writable  } from "svelte/store";

const api_url = import.meta.env.VITE_API_URL;

export const userStore = writable<User | null>(null);

export const fetchAllUsers = async () => {
    try {
        const response = await axios.get(`${api_url}/api/users`);
        return response.data.data as User[];
    } catch (error) {
        console.error("Error fetching users:", error);
        return [];
    }
}

export const updateUser = async (userId: string, nickname: string, image_id: number) => {
    try {
        const response = await axios.put(`${api_url}/api/users/${userId}`, {
            nickname,
            image_id
        });
        setUser(response.data.data);
        console.log("User updated successfully", response.data.data);
        return true;
    } catch (error) {
        console.error("Error updating user:", error);
        return false;
    }
}