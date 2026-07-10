import axios from 'axios';
import { writable, get } from 'svelte/store';
import type { GameSession } from '$lib/helpers/gamesession';
import type { User } from '$lib/helpers/user';
import { authStore } from './auth';

let user: User | null;

export type GameSessionStore = {
    currentSession: GameSession | null;
    isLoading: boolean;
}

export const gameSessionStore = writable<GameSessionStore>({
    currentSession: null,
    isLoading: false
});

export const fetchGameSession = async () => {
    const api_url = import.meta.env.VITE_API_URL;
    const id = localStorage.getItem('uid');
    gameSessionStore.update(store => ({ ...store, isLoading: true }));

    try {
        const response = await axios.get(`${api_url}/api/game_sessions/${id}`);
        if(response.status !== 200) {
            gameSessionStore.update(() => ({
                currentSession: null,
                isLoading: false
            }));
            return;
        }
        const data = response.data.data[0] as GameSession;
        
        gameSessionStore.update(() => ({
            currentSession: data,
            isLoading: false
        }));
    } catch (error) {
        console.error('Error fetching game session:', error);
        gameSessionStore.update(() => ({
            currentSession: null,
            isLoading: false
        }));
    }
};

export const createGameSession = async (difficulty: string, category: string = '') => {
    const api_url = import.meta.env.VITE_API_URL;
    const uid = localStorage.getItem('uid');
    let payload: any = {
        uid: uid,
        difficulty: difficulty
    }

    if (!uid) {
        console.error('User ID not found');
        return;
    }

    if(difficulty === 'practice' && category !== '') {
        payload.sub_difficulty = category;
    }

    try {
        const response = await axios.post(`${api_url}/api/game_sessions`, payload);

        if (response.status === 201) {
            const data = response.data.data as GameSession;
            gameSessionStore.update(() => ({
                currentSession: data,
                isLoading: false
            }));

            return true;
        } else {
            console.error('Error creating game session:', response.statusText);
            return false;
        }
    } catch (error) {
        console.error('Error creating game session:', error);
    }
};

export const updateGameSession = async (session: GameSession, score: number, is_sub_only: boolean = false) => {
    const api_url = import.meta.env.VITE_API_URL;
    let session_id = session.id ?? 0;
    let is_game_over = session.current_question_index === session.question_array.length - 1 ? 1 : 0;
    let running_score = session.score + score;

    console.log('Updating game session with ID:', session_id, 'Score:', score, 'Is Game Over:', is_game_over);

    gameSessionStore.update(store => ({ ...store, isLoading: true }));

    try {
        const response = await axios.put(`${api_url}/api/game_sessions/${session_id}`, {
            score: running_score,
            current_question_index: session.current_question_index + 1,
            is_game_over: is_game_over,
            is_sub_only: is_sub_only ? 1 : 0
        });
        if (response.status === 200) {
            const data = response.data.data as GameSession;
            gameSessionStore.update(() => ({
                currentSession: data,
                isLoading: false
            }));
            return true;
        } else {
            console.error('Error updating game session:', response.statusText);
            return false;
        }
    } catch (error) {
        console.error('Error updating game session:', error);
        return false;
    }
};

export const fetchGameSessionStats = async() => {
    const api_url = import.meta.env.VITE_API_URL;
    const uid = localStorage.getItem('uid');
    const difficulty = get(gameSessionStore).currentSession?.difficulty || 'easy';
    console.log('Fetching stats for user ID:', uid, 'with difficulty:', difficulty);
    if (!uid) {
        console.error('User ID not found');
        return;
    }
    try {
        const response = await axios.get(`${api_url}/api/game_sessions/${uid}/${difficulty}`);
        if (response.status === 200) {
            const data = response.data.data;
            
            const allQuestions = data.flatMap((session: any) => session.ordinal_array);
            const allCorrectAnswers = data.flatMap((session: any) => session.is_correct_array);
            
            let allAnsweredQuestions: number[] = [];
            data.forEach((session: any) => {
                const questionCount = session.ordinal_array.length;
                let sessionAnswered: number[] = [];
                
                if (session.is_game_over === 1) {
                    sessionAnswered = new Array(questionCount).fill(1);
                } else {
                    sessionAnswered = new Array(questionCount).fill(0);
                    for (let i = 0; i < session.current_question_index; i++) {
                        sessionAnswered[i] = 1;
                    }
                }
                
                allAnsweredQuestions = allAnsweredQuestions.concat(sessionAnswered);
            });
            
            return {
                allQuestions,
                allCorrectAnswers,
                allAnsweredQuestions,
                originalData: data
            };
        } else {
            console.error('Error fetching game session stats:', response.statusText);
            return false;
        }
    } catch (error) {
        console.error('Error fetching game session stats:', error);
        return false;
    }
};