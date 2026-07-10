
export type GameSession = {
  id: number;
  uid: number;
  question_array: number[];
  current_question_index: number;
  difficulty: string;
  score: number;
  is_game_over: number;
  created_at: string;
  updated_at: string;
};