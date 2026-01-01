
export enum Language {
  SPANISH = 'Spanish',
  GERMAN = 'German',
  BULGARIAN = 'Bulgarian'
}

export enum Proficiency {
  A1 = 'A1 - Beginner',
  A2 = 'A2 - Elementary',
  B1 = 'B1 - Intermediate',
  B2 = 'B2 - Upper Intermediate'
}

export interface Lesson {
  id: string;
  title: string;
  icon: string;
  description: string;
  objective: string;
  grammarFocus: string;
  prompt: string;
}

export interface TranscriptionItem {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
