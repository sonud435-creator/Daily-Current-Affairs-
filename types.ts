export interface MCQOption {
  question: string;
  options: string[];
  answer: string;
}

export interface NewsTopic {
  title: string;
  category: string[];
  summary_hindi: string;
  article_hindi: string;
  prelims_points: string[];
  mains_points: string[];
  mcq_questions: MCQOption[];
  mains_questions?: string[];
  image_prompt: string;
}

export interface DailyNewsResponse {
  date: string;
  topics: NewsTopic[];
}

export interface LoadingState {
  status: 'idle' | 'generating_text' | 'generating_images' | 'complete' | 'error';
  message?: string;
}