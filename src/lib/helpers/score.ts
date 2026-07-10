import type { User } from "./user"

export type Score = {
    id: number;
    user: User;
    high_score: number;
}
