import axios from "axios";
import type { AnswerBucket } from "../lib/helpers/answer";

export const fetchAnswerBucketsByUser = async(uid:number) => {
    const api_url = import.meta.env.VITE_API_URL;
    try {
        const response = await axios.get(`${api_url}/api/answer_buckets/${uid}`);
        if(response.status !== 200) {
            return [];
        }
        const data = response.data.data as AnswerBucket[];
        return data;
    } catch (error) {
        console.error('Error fetching answer buckets:', error);
        return [];
    }
}
