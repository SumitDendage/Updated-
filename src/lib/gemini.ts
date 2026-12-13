import { callAI } from './ai';

export interface EntryAnalysis {
  primaryEmotion: string;
  sentimentScore: number;
  improvementTip: string;
  tags: string[];
}

export async function analyzeEntry(content: string): Promise<EntryAnalysis | null> {
  try {
    const { analysis } = await callAI<{ analysis: EntryAnalysis }>('analyze', { content });
    return analysis;
  } catch (error) {
    console.warn('Entry analysis unavailable:', error);
    return null;
  }
}

export async function getProactivePrompt(lastEntries?: string[]): Promise<string> {
  try {
    const { prompt } = await callAI<{ prompt: string }>('prompt', { lastEntries });
    return prompt || 'How are you truly feeling today?';
  } catch {
    return 'How are you truly feeling today?';
  }
}
