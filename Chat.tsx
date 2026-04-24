import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import OpenAI from 'openai';

export const AIService = {
  async chat(message: string, history: { role: 'user' | 'assistant', content: string }[]) {
    const env = (import.meta as any).env;
    const apiKey = env.VITE_OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OpenAI API Key not found. Please add VITE_OPENAI_API_KEY to your environment.');
    }

    const openai = new OpenAI({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true
    });

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are Aura, an empathetic and wise AI journal assistant. You help users reflect on their day, find patterns in their thoughts, and provide gentle guidance for personal growth." },
        ...history,
        { role: "user", content: message }
      ],
    });

    return response.choices[0].message.content || "I couldn't generate a response.";
  }
};

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Chat({ uid }: { uid: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await AIService.chat(input, messages);
      const assistantMessage: Message = {
        role: 'assistant',
        content: response
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('OpenAI Error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Error: ${error.message || 'Failed to get response from AI'}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-display font-semibold text-aura-text">Aura Assistant</h2>
          <p className="text-slate-400">Your companion for self-reflection.</p>
        </div>
        <button 
          onClick={clearChat}
          className="p-2 text-aura-dim hover:text-red-400 transition-colors"
          title="Clear Conversation"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 mb-6 pr-4 no-scrollbar"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <Bot className="w-12 h-12 text-aura-teal" />
            <p className="text-aura-text">How are you feeling today? I'm here to listen and reflect with you.</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((message, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex gap-4 p-4 rounded-2xl max-w-[80%]",
                message.role === 'user' 
                  ? "bg-aura-purple/10 border border-aura-purple/20 ml-auto" 
                  : "bg-aura-glass border border-aura-glass-border mr-auto"
              )}
            >
              <div className="shrink-0 pt-1">
                {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-aura-teal" />}
              </div>
              <div className="text-aura-text/90 leading-relaxed text-sm whitespace-pre-wrap">
                {message.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4 p-4 bg-aura-glass border border-aura-glass-border rounded-2xl w-fit"
          >
            <Loader2 className="w-4 h-4 animate-spin text-aura-teal" />
            <span className="text-sm text-aura-dim italic">Aura is thinking...</span>
          </motion.div>
        )}
      </div>

      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Message Aura..."
          className="w-full bg-aura-glass border border-aura-glass-border rounded-2xl py-4 pl-4 pr-14 text-sm outline-none focus:border-aura-teal/50 transition-all text-aura-text resize-none min-h-[60px]"
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="absolute right-3 bottom-3 p-2 rounded-xl bg-aura-teal text-white disabled:opacity-50 disabled:grayscale transition-all hover:scale-105"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
