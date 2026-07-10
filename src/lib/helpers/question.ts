import type { Image } from "./image";
import type { Answer } from "./answer";

export type Question = {
    id: number;
    ordinal: number;
    question_text: string;
    question_content: string;
    difficulty: string;
    type: string;
    image: Image | null;
    solution_image: Image | null;
    answers: Answer[];
}