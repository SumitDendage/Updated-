import React, { useState, useEffect } from 'react';
import { StorageService } from '../lib/storage';
import { format } from 'date-fns';
import { History, CalendarDays, Search } from 'lucide-react';
import { JournalEntry } from '../types';

export default function Memories({ uid }: { uid: string }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    return StorageService.getEntries(uid, setEntries, (error) => {
      console.error("Memories entries listener error:", error);
    });
  }, [uid]);

  const filteredEntries = entries.filter(e => 
    e.content.toLowerCase().includes(search.toLowerCase()) || 
    e.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  const onThisDay = entries.find(e => {
    const d = new Date(e.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getDate() === now.getDate() && d.getFullYear() < now.getFullYear();
  });

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-12">
      <div className="flex items-center justify-between gap-8">
        <div className="flex-1">
          <h2 className="text-3xl font-display font-semibold text-aura-text mb-2">Memory Vault</h2>
          <p className="text-slate-400">Revisit your past self.</p>
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search moments..." 
            className="w-full bg-aura-glass border border-aura-glass-border rounded-2xl py-3 pl-12 pr-4 text-sm outline-none focus:border-aura-glass-border/40 transition-colors text-aura-text"
          />
        </div>
      </div>

      {onThisDay && (
        <div className="p-8 rounded-3xl bg-gradient-to-br from-aura-purple/20 to-transparent border border-aura-glass-border">
          <div className="flex items-center gap-4 mb-6">
            <CalendarDays className="w-6 h-6 text-aura-purple" />
            <h3 className="text-xl font-display font-medium text-aura-text">On This Day</h3>
          </div>
          <div className="p-6 rounded-2xl bg-aura-bg/40 border border-aura-glass-border">
            <p className="text-aura-text/80 italic mb-4 leading-relaxed">
              "{onThisDay.content}"
            </p>
            <p className="text-xs font-mono text-slate-500">
              Written {new Date().getFullYear() - new Date(onThisDay.createdAt).getFullYear()} years ago today
            </p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h3 className="text-xl font-display font-medium text-aura-text px-2">Timeline</h3>
        {filteredEntries.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-aura-glass-border rounded-3xl text-slate-600">
            No memories found yet. Start journaling to fill your vault.
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <div key={entry.id} className="p-6 rounded-2xl card-aura hover:bg-aura-glass/20 transition-all cursor-pointer border border-aura-glass-border flex gap-6">
              <div className="w-20 text-center shrink-0 border-r border-aura-glass-border pr-6">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter">
                  {format(new Date(entry.createdAt), 'MMM')}
                </p>
                <p className="text-2xl font-display font-semibold text-aura-text">
                  {format(new Date(entry.createdAt), 'dd')}
                </p>
                <p className="text-[10px] text-slate-600 font-mono">
                  {format(new Date(entry.createdAt), 'yyyy')}
                </p>
              </div>
              <div className="flex-1 space-y-3">
                {entry.imageUrl && (
                  <div className="w-full h-48 rounded-xl overflow-hidden mb-4 bg-aura-glass">
                    <img 
                      src={entry.imageUrl} 
                      alt="Moment" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <p className="text-aura-text/80 line-clamp-2 leading-relaxed">{entry.content}</p>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] px-2 py-1 rounded bg-aura-purple/20 text-aura-purple font-bold uppercase">
                    {entry.emotion}
                  </span>
                  <div className="flex gap-2">
                    {entry.tags.map(t => (
                      <span key={t} className="text-[10px] text-slate-500 uppercase font-mono">#{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )
        ))}
      </div>
    </div>
  );
}
