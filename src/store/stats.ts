import type { Question } from "$lib/helpers/question";
import axios from "axios";

export type AnswerBucketStat ={
    qid: number
    count: number
}

// API response type (different from the Question type used in the app)
export type ApiQuestion = {
    id: number;
    ordinal: number;
    question_text: string;
    question_content: string;
    difficulty: string;
    type: string;
    image_id: number | null;
    solution_image_id: number | null;
    created_at: string | null;
    updated_at: string | null;
}

export type ApiStatsResponse = {
    total_users: number;
    questions: ApiQuestion[];
    questions_answered: AnswerBucketStat[];
    questions_answered_correctly: AnswerBucketStat[];
}

export type Stats = {
    total_users: number;
    questions: Question[];
    questions_answered: AnswerBucketStat[];
    questions_answered_correctly: AnswerBucketStat[];
}

export const getStats = async() => {
    const api_url = import.meta.env.VITE_API_URL;
    
    // Check if API URL is configured
    if (!api_url) {
        console.warn("VITE_API_URL environment variable is not set");
        throw new Error("API URL not configured. Please set VITE_API_URL environment variable.");
    }
    
    try {
        console.log("Fetching stats from:", `${api_url}/api/answer_buckets/stats`);
        const response = await axios.get(`${api_url}/api/answer_buckets/stats`);
        
        // Check if response has data
        if (!response.data) {
            throw new Error("No data received from API");
        }
        
        // The API returns data directly, not wrapped in a data property
        const apiData = response.data as ApiStatsResponse;
        
        // Convert API response to expected format
        const data: Stats = {
            total_users: apiData.total_users,
            questions: apiData.questions.map(apiQuestion => ({
                id: apiQuestion.id,
                ordinal: apiQuestion.ordinal,
                question_text: apiQuestion.question_text,
                question_content: apiQuestion.question_content,
                difficulty: apiQuestion.difficulty,
                type: apiQuestion.type,
                image: null, // Convert image_id to null for now
                solution_image: null, // Convert solution_image_id to null for now
                answers: [] // Empty answers array as it's not in the API response
            })),
            questions_answered: apiData.questions_answered,
            questions_answered_correctly: apiData.questions_answered_correctly
        };
        
        console.log("Stats fetched successfully:", data);
        return data;
    } catch (error: any) {
        console.error("Error fetching question stats:", error);
        
        // Re-throw the error so the component can handle it
        if (error.response) {
            throw new Error(`API Error ${error.response.status}: ${error.response.statusText}`);
        } else if (error.request) {
            throw new Error("Network error: Unable to reach the API server");
        } else {
            throw error;
        }
    }
}



