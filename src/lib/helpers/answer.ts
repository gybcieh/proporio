import type { Image } from "./image";

export type Answer = 
{
    id: number;
    qid: number;
    answer_text: string;
    type: string;
    sub_type: string;
    image: Image | null;
    is_correct: number;
}

export type AnswerBucket = {
    id: number;
    uid: string;
    qid: number;
    is_correct: number;
}