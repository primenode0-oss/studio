export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface Persona {
  id: string;
  name: string;
  description: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
}
