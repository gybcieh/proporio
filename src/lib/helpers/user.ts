import type { Image } from "./image"

type LocalScore = {
    id: number;
    high_score: number;
}

export type User = {
    id: number;
    name: string;
    nickname: string;
    username: string;
    email: string;
    role: string;
    scores: LocalScore[];
    image: Image;
    created_at: string;
    updated_at: string;
}