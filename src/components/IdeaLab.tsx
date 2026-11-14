import React, { useState, useEffect } from 'react';
import { Lightbulb, Plus, Zap, Star, Trash2, Loader2, Sparkles } from 'lucide-react';
import { StorageService } from '../lib/storage';
import { AIService } from './Chat';
import { Idea } from '../types';
import { cn } from '../lib/utils';

export default function IdeaLab({ uid }: { uid: string }) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [newIdea, setNewIdea] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    return StorageService.getIdeas(uid, setIdeas);
  }, [uid]);

  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdea.trim()) return;

    await StorageService.saveIdea(uid, {
      title: newIdea.split('\n')[0].substring(0, 50),
      content: newIdea,
      status: 'Idea',
      color: 'bg-brand-sunset'
    });
    setNewIdea('');
    setIsAdding(false);
  };

  const handleEnhance = async (idea: Idea) => {
    setIsGenerating(true);
    try {
      const prompt = `Convert this idea into a structured project plan with: 
      1. Potential features
      2. Tech stack recommendations
      3. First 3 steps to take.
      
      Idea: ${idea.content}`;
      
      const enhancement = await AIService.chat(prompt, []);
      
      await StorageService.saveIdea(uid, {
        title: `Project Plan: ${idea.title}`,
        content: enhancement,
        status: 'Planning',
        color: 'bg-brand-violet'
      });
    } catch (error) {
      console.error('Error enhancing idea:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-semibold text-aura-text mb-2">Idea Lab</h2>
          <p className="text-slate-400">Capture the sparks before they fade.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-6 py-3 rounded-2xl bg-aura-text text-aura-bg font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          Capture Idea
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-aura-bg border border-aura-glass-border w-full max-w-lg rounded-3xl p-8">
            <h3 className="text-xl font-display font-semibold text-white mb-6">New Idea</h3>
            <form onSubmit={handleAddIdea} className="space-y-6">
              <textarea
                autoFocus
                value={newIdea}
                onChange={(e) => setNewIdea(e.target.value)}
                placeholder="What's on your mind? Just let it flow..."
                className="w-full h-40 bg-aura-glass border border-aura-glass-border rounded-2xl p-4 text-aura-text outline-none focus:border-aura-teal/50 resize-none"
              />
              <div className="flex justify-end gap-4">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-6 py-2 text-aura-dim hover:text-white"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-8 py-2 bg-aura-teal text-white rounded-xl font-bold"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ideas.map((idea) => (
          <div key={idea.id} className="p-8 rounded-3xl card-aura flex flex-col gap-6 relative group overflow-hidden transition-all border border-aura-glass-border bg-aura-glass/5">
            <div className="flex justify-between items-start">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white", idea.color)}>
                <Zap className="w-5 h-5" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEnhance(idea)}
                  disabled={isGenerating}
                  className="p-2 text-aura-teal hover:bg-aura-teal/10 rounded-lg transition-colors"
                  title="Enhance with AI"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => StorageService.deleteIdea(uid, idea.id)}
                  className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-display font-medium text-aura-text mb-2">{idea.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">{idea.content}</p>
            </div>

            <div className="mt-auto pt-6 flex items-center justify-between border-t border-aura-glass-border">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", idea.color)} />
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">{idea.status}</span>
              </div>
              <Star className="w-4 h-4 text-slate-600 hover:text-brand-sunset transition-colors cursor-pointer" />
            </div>
          </div>
        ))}

        <button 
          onClick={() => setIsAdding(true)}
          className="p-8 min-h-[250px] rounded-3xl border-2 border-dashed border-aura-glass-border flex flex-col items-center justify-center gap-4 text-slate-500 hover:border-aura-text/20 hover:text-aura-text transition-all"
        >
          <div className="w-12 h-12 rounded-full bg-aura-glass flex items-center justify-center">
            <Plus className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium">Capture a new thought</span>
        </button>
      </div>
    </div>
  );
}
