import React, { useState } from 'react';
import { Send, CheckCircle2, MessageSquare, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { StorageService } from '../lib/storage';

export default function HelpDesk({ uid }: { uid: string }) {
  const [query, setQuery] = useState('');
  const [sent, setSent] = useState(false);
  const [type, setType] = useState('Technical Issue');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      await StorageService.saveHelpQuery(uid, { content: query, type, status: 'open' });
      setSent(true);
      setQuery('');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto flex flex-col gap-12">
      <div className="text-center">
        <h2 className="text-4xl font-display font-semibold text-aura-text mb-4">Support & Feedback</h2>
        <p className="text-slate-400 text-lg">Have a feature request or need technical help? We're here for you.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Technical Issue', icon: MessageSquare, color: 'text-aura-purple' },
          { label: 'Feature Request', icon: Send, color: 'text-aura-teal' },
          { label: 'General Feedback', icon: Clock, color: 'text-orange-400' },
        ].map((item) => (
          <button 
            key={item.label} 
            onClick={() => setType(item.label)}
            className={cn(
              "p-6 rounded-2xl border text-left transition-all",
              type === item.label ? "bg-aura-glass border-aura-glass-border shadow-lg" : "bg-aura-glass/50 border-aura-glass-border/50 hover:border-aura-glass-border"
            )}
          >
            <item.icon className={`w-8 h-8 ${item.color} mb-4`} />
            <h3 className="text-lg font-medium text-aura-text mb-1">{item.label}</h3>
            <p className="text-xs text-slate-500">Typical response time: 24h</p>
          </button>
        ))}
      </div>

      <div className="p-8 rounded-3xl card-aura relative overflow-hidden">
        {sent ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-aura-teal/20 flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-aura-teal" />
            </div>
            <h3 className="text-2xl font-display font-semibold text-aura-text mb-2">Message Received</h3>
            <p className="text-slate-400">Our team will get back to you shortly.</p>
            <button 
              onClick={() => setSent(false)}
              className="mt-8 px-6 py-2 rounded-xl border border-aura-glass-border text-sm font-medium hover:bg-aura-glass transition-colors"
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Message</label>
              <textarea 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="How can we help make AuraJournal better for you?"
                className="w-full h-40 bg-aura-glass border border-aura-glass-border rounded-2xl p-4 outline-none focus:border-aura-purple/50 transition-colors resize-none text-aura-text"
              />
            </div>
            <button 
              type="submit"
              className="w-full py-4 rounded-2xl bg-aura-text text-aura-bg font-bold text-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              Dispatch to Developers
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
