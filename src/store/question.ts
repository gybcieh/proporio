import axios from "axios";
import { writable } from "svelte/store";
import type { Question } from "$lib/helpers/question";

export type QuestionStore = {
    currentQuestion: Question | null;
    isLoading: boolean;
}

export const questionStore = writable<QuestionStore>({
    currentQuestion: null,
    isLoading: false
});

export const fetchQuestion = async (id:number) => {
    const api_url = import.meta.env.VITE_API_URL;
    questionStore.update(store => ({ ...store, isLoading: true }));

    try {
        const response = await axios.get(`${api_url}/api/questions/${id}`);
        if(response.status !== 200) {
            questionStore.update(() => ({
                currentQuestion: null,
                isLoading: false
            }));
            return;
        }
        const data = response.data.data as Question;
        questionStore.update(() => ({
            currentQuestion: data,
            isLoading: false
        }));
    } catch (error) {
        console.error('Error fetching question:', error);
        questionStore.update(() => ({
            currentQuestion: null,
            isLoading: false
        }));
    }
};

export type AllQuestionsStore = {
    questions: Question[];
    totalPages:number;
    totalQuestions:number;
    isLoading: boolean;
}

export const allQuestionsStore = writable<AllQuestionsStore>({
    questions: [],
    totalPages: 0,
    totalQuestions: 0,
    isLoading: false
});

export const fetchAllQuestions = async (searchTerm: string, difficulty: string, type: string, page: number) => {
    const api_url = import.meta.env.VITE_API_URL;
    allQuestionsStore.update(store => ({ ...store, isLoading: true }));

    try {
        const response = await axios.get(`${api_url}/api/questions`, {
            params: {
                search: searchTerm,
                difficulty: difficulty,
                type: type,
                page: page
            }
        });
        if (response.status !== 200) {
            allQuestionsStore.update(() => ({
                questions: [],
                totalPages: 0,
                totalQuestions: 0,
                isLoading: false
            }));
            return;
        }
        const data = response.data;
        allQuestionsStore.update(() => ({
            questions: data.data as Question[],
            totalPages: data.total_pages || 0,
            totalQuestions: data.total || 0,
            isLoading: false
        }));
    } catch (error) {
        console.error('Error fetching questions:', error);
        allQuestionsStore.update(() => ({
            questions: [],
            totalPages: 0,
            totalQuestions: 0,
            isLoading: false
        }));
    }
};

export const updateQuestion = async(payload: Question) => {
    const api_url = import.meta.env.VITE_API_URL;
    
    // Basic payload validation
    if (!payload.id) {
        throw new Error('Question ID is required for update');
    }
    
    if (!payload.question_text?.trim()) {
        throw new Error('Question text is required');
    }
    
    if (!payload.question_content?.trim()) {
        throw new Error('Question content is required');
    }
    
    try {
        console.log(`Updating question ${payload.id} at ${api_url}/api/questions/${payload.id}`);
        const response = await axios.put(`${api_url}/api/questions/${payload.id}`, payload);
        
        if (response.status === 200 || response.status === 201) {
            console.log('Question update successful:', response.data);
            return response.data;
        } else {
            throw new Error(`Unexpected response status: ${response.status}`);
        }
    } catch (error) {
        console.error('Error updating question:', {
            error,
            questionId: payload.id,
            endpoint: `${api_url}/api/questions/${payload.id}`,
            timestamp: new Date().toISOString()
        });
        
        // Re-throw with more context if it's an axios error
        if (axios.isAxiosError(error)) {
            if (error.response) {
                const errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
                throw new Error(errorMessage);
            } else if (error.request) {
                throw new Error('Network error: Could not connect to server');
            } else {
                throw new Error('Request configuration error');
            }
        } else {
            throw error;
        }
    }
};

export const getAllQuestions = async () => {
    const api_url = import.meta.env.VITE_API_URL;
    try {
        const response = await axios.get(`${api_url}/api/questions/all`);
        if (response.status !== 200) {
            return [];
        }
        return response.data.data as Question[];
    } catch (error) {
        console.error('Error fetching questions:', error);
        return [];
    }
};
