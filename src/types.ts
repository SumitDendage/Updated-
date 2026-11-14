export type EntryCategory = 'daily' | 'dream' | 'improvement' | 'idea';

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  category: EntryCategory;
  sentiment: string;
  emotion: string;
  wisdom: string;
  tags: string[];
  imageUrl?: string;
  createdAt: string; // ISO string
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  streak: number;
  totalEntries: number;
  joinedAt: string;
  theme?: 'dark' | 'light-brown';
  points?: number;
  level?: number;
  lastEntryDate?: any;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  createdAt: string;
}

export interface HelpQuery {
  id: string;
  type: string;
  content: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface Idea {
  id: string;
  title: string;
  content: string;
  status: string;
  color: string;
  createdAt: any;
}
