import React, { useState, useRef } from 'react';
import { 
  Type, 
  Moon, 
  TrendingUp, 
  Lightbulb, 
  Image as ImageIcon, 
  Maximize2,
  Loader2,
  X,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { analyzeEntry } from '../lib/gemini';
import { StorageService } from '../lib/storage';
import { serverTimestamp, doc, writeBatch, increment, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';

const categories = [
  { id: 'daily', label: 'Daily Log', icon: Type, color: 'text-aura-dim' },
  { id: 'dream', label: 'Dreams', icon: Moon, color: 'text-aura-purple' },
  { id: 'improvement', label: 'Improve', icon: TrendingUp, color: 'text-aura-teal' },
  { id: 'idea', label: 'Develop', icon: Lightbulb, color: 'text-brand-sunset' },
];

export default function EntryEditor({ uid }: { uid: string }) {
  const [category, setCategory] = useState<string>('daily');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeEntry(content);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis error:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    setIsSaving(true);
    
    try {
      let imageUrl = '';
      if (imageFile) {
        imageUrl = await StorageService.uploadImage(uid, imageFile);
      }

      let finalAnalysis = analysis;
      if (!finalAnalysis) {
        finalAnalysis = await analyzeEntry(content);
      }

      const userProfile = await StorageService.getProfile(uid);
      
      const POINTS_PER_IMAGE = 50;
      const POINTS_PER_CHARACTER = 0.5;
      const ANALYSIS_BONUS = 50;

      let pointsEarned = 0;
      if (imageUrl) pointsEarned += POINTS_PER_IMAGE;
      pointsEarned += Math.floor(content.length * POINTS_PER_CHARACTER);
      if (finalAnalysis) pointsEarned += ANALYSIS_BONUS;

      const currentPoints = userProfile?.points || 0;
      const newTotalPoints = currentPoints + pointsEarned;
      const nextLevel = Math.floor(newTotalPoints / 500) + 1;

      const batch = writeBatch(db);
      
      const entryRef = doc(collection(db, `users/${uid}/entries`));
      batch.set(entryRef, {
        title: title || format(new Date(), 'MMM dd, HH:mm'),
        content,
        category,
        sentiment: finalAnalysis?.sentimentScore?.toString() || "0.5",
        emotion: finalAnalysis?.primaryEmotion || "Neutral",
        wisdom: finalAnalysis?.improvementTip || "Continue reflecting.",
        tags: finalAnalysis?.tags || [],
        imageUrl: imageUrl || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      const profileRef = doc(db, 'users', uid);
      batch.update(profileRef, {
        points: newTotalPoints,
        level: nextLevel,
        totalEntries: increment(1),
        lastEntryDate: serverTimestamp()
      });

      await batch.commit();

      setContent('');
      setTitle('');
      setAnalysis(null);
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error("Save error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 p-12 flex flex-col gap-8 relative overflow-y-auto">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImageSelect} 
        accept="image/*" 
        className="hidden" 
      />
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={cn(
                "px-6 py-2 rounded-full text-[10px] uppercase font-bold tracking-[0.1em] border transition-all duration-300",
                category === cat.id 
                  ? "bg-aura-purple border-aura-purple text-white shadow-lg shadow-aura-purple/20" 
                  : "bg-aura-glass border-aura-glass-border text-aura-dim hover:text-aura-text"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "p-2.5 rounded-xl bg-aura-glass border border-aura-glass-border transition-all",
              imagePreview ? "text-aura-teal border-aura-teal/50" : "text-aura-dim hover:text-aura-text"
            )}
          >
            <ImageIcon className="w-4 h-4" />
          </button>
          <button type="button" className="p-2.5 rounded-xl bg-aura-glass border border-aura-glass-border text-aura-dim hover:text-aura-text transition-all">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="card-aura flex-1 flex flex-col relative group">
        {imagePreview && (
          <div className="relative mb-8 rounded-2xl overflow-hidden aspect-video bg-aura-glass">
            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <button 
              type="button"
              onClick={() => { setImageFile(null); setImagePreview(null); }}
              className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <input 
          type="text" 
          placeholder="Give this moment a name..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-transparent border-none outline-none text-4xl font-light text-aura-text mb-8 placeholder:text-aura-text/10"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Quiet your mind and write..."
          className="flex-1 bg-transparent border-none outline-none text-xl leading-[1.8] resize-none placeholder:text-aura-dim/30 font-sans scrollbar-hide text-aura-dim focus:text-aura-text transition-colors"
        />
        
        <div className="mt-auto pt-8 flex items-center justify-between border-t border-aura-glass-border">
          <p className="text-[10px] text-aura-dim/40 font-bold uppercase tracking-widest">
            {content.trim() ? content.trim().split(/\s+/).length : 0} words collected
          </p>
          <div className="flex gap-4">
            <motion.button 
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !content.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-3 rounded-xl bg-aura-glass border border-aura-glass-border text-aura-text text-xs font-bold uppercase tracking-widest flex items-center gap-2 disabled:opacity-50"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-aura-teal" />}
              Analyze
            </motion.button>
            <motion.button 
              type="button"
              onClick={handleSave}
              disabled={isSaving || !content.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-10 py-3 rounded-xl bg-aura-text text-aura-bg text-xs font-bold uppercase tracking-widest disabled:opacity-50 shadow-xl shadow-aura-text/5"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Entry"}
            </motion.button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {analysis && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute top-32 right-16 w-80 bg-aura-bg border border-aura-glass-border p-8 rounded-[32px] shadow-2xl z-20"
          >
            <div className="flex items-center justify-between mb-8">
              <span className="micro-label">Aura Insights</span>
              <button 
                type="button"
                onClick={() => setAnalysis(null)}
                className="p-1 rounded-full hover:bg-aura-glass text-aura-dim transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-8">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-aura-teal/10 to-aura-purple/10 border border-aura-glass-border">
                <p className="text-[10px] uppercase tracking-widest font-bold text-aura-teal mb-2">Reflection</p>
                <p className="text-sm text-aura-text/80 leading-relaxed italic">
                  "{analysis.improvementTip || analysis.tip || "How does this compare to your last major build?"}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-aura-glass border border-aura-glass-border">
                  <p className="text-[10px] uppercase font-bold text-aura-dim mb-1">Emotion</p>
                  <p className="text-sm font-medium text-aura-text capitalize">{analysis.primaryEmotion || analysis.emotion}</p>
                </div>
                <div className="p-3 rounded-xl bg-aura-glass border border-aura-glass-border">
                  <p className="text-[10px] uppercase font-bold text-aura-dim mb-1">Focus</p>
                  <p className="text-sm font-medium text-aura-teal">{(analysis.sentimentScore * 10).toFixed(1)}/10</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(analysis.tags || []).map((tag: string) => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-aura-glass border border-aura-glass-border text-[9px] text-aura-dim uppercase font-bold tracking-widest">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
