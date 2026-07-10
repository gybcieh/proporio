import type { Score } from "../lib/helpers/score"
import { writable } from "svelte/store";
import axios from "axios";

export type ScoreStore = {
    scores: Score[];
    isLoading: boolean;
}

export const scoreStore = writable<ScoreStore>({
    scores: [],
    isLoading: false
});

export const fetchScores = async () => {
    const api_url = import.meta.env.VITE_API_URL;
    scoreStore.update(store => ({ ...store, isLoading: true }));
    try {
        const response = await axios.get(`${api_url}/api/scores`);
        const data = response.data.data as Score[];
        scoreStore.update(store => ({ ...store, scores: data }));
    } catch (error) {
        console.error("Error fetching scores:", error);
    } finally {
        scoreStore.update(store => ({ ...store, isLoading: false }));
    }
};