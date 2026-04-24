import React from 'react';
import { Target, ArrowUpRight, CheckCircle2, TrendingUp } from 'lucide-react';

const challenges = [
  { id: 1, title: 'Morning Mindfulness', description: 'Write one thing you are grateful for immediately after waking up.', impact: 'High', color: 'text-brand-violet' },
  { id: 2, title: 'The 5-Minute Mirror', description: 'Reflect on one specific mistake today and how to fix it.', impact: 'Medium', color: 'text-brand-teal' },
  { id: 3, title: 'Future Self Letter', description: 'Write a short note to yourself 1 month from now.', impact: 'High', color: 'text-brand-sunset' },
];

export default function GrowthSection({ uid }: { uid: string }) {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-semibold text-aura-text mb-2">Growth Center</h2>
          <p className="text-slate-400">Micro-habits for a massive transformation.</p>
        </div>
        <div className="px-6 py-3 rounded-2xl bg-brand-violet/10 border border-brand-violet/20 flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-brand-violet" />
          <span className="text-sm font-medium text-brand-violet">Level 4 Mindset</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {challenges.map((item) => (
          <div key={item.id} className="p-8 rounded-3xl card-aura space-y-6 hover:bg-aura-glass/50 transition-all group cursor-pointer">
            <div className={`w-12 h-12 rounded-xl bg-aura-glass flex items-center justify-center ${item.color}`}>
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-display font-medium text-aura-text mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
            </div>
            <div className="pt-4 border-t border-aura-glass-border flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Impact: {item.impact}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-aura-text transition-colors" />
            </div>
          </div>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-aura-glass/20 border border-aura-glass-border">
        <h3 className="text-xl font-display font-medium text-aura-text mb-6">Recent Improvements</h3>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-aura-glass/5 border border-aura-glass-border">
              <CheckCircle2 className="w-5 h-5 text-brand-teal" />
              <div>
                <p className="text-sm text-aura-text/80 font-medium">Reduced screen time by 20%</p>
                <p className="text-xs text-slate-500">Auto-detected from April 20th Entry</p>
              </div>
              <span className="ml-auto text-xs font-mono text-slate-600">Apr 21</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
