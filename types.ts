
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  audioData?: string;
  timestamp: Date;
}

export interface KeynoteTopic {
  title: string;
  description: string;
}

export enum ApplicationState {
  CHAT = 'CHAT',
  LEAD_FORM = 'LEAD_FORM',
  CANVAS_EXPLORER = 'CANVAS_EXPLORER'
}
