export interface Message {
  id: number;
  role: "user" | "bot";
  content: string;
  time: string;
  attachments?: string[];
  image?: string;  
}
export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Conversation {
  id: number;
  title: string;
  time: string;
  active?: boolean;
}