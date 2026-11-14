import React, { useState, useEffect } from 'react';
import { StorageService } from '../lib/storage';
import { JournalEntry } from '../types';
import { 
  XAxis, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function Analytics({ uid }: { uid: string }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    return StorageService.getEntries(uid, setEntries, (error) => {
      console.error("Analytics entries listener error:", error);
    });
  }, [uid]);

  const moodData = entries.length > 0 
    ? [...entries].reverse().slice(-7).map(e => ({
        name: new Date(e.createdAt).toLocaleDateString('en-US', { weekday: 'short' }),
        vibe: parseFloat(e.sentiment) * 10
      }))
    : [
        { name: 'Mon', vibe: 0 },
        { name: 'Tue', vibe: 0 },
        { name: 'Wed', vibe: 0 },
        { name: 'Thu', vibe: 0 },
        { name: 'Fri', vibe: 0 },
        { name: 'Sat', vibe: 0 },
        { name: 'Sun', vibe: 0 },
      ];

  const categoryCounts = entries.reduce((acc: Record<string, number>, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const total = (entries.length || 1) as number;
  const topicData = Object.entries(categoryCounts).map(([name, count]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: Math.round(((count as number) / total) * 100)
  }));
  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col">
          <div className="mb-6">
            <h3 className="text-xl font-display font-medium text-white">Mood Flow</h3>
            <p className="text-sm text-slate-500">Your emotional trend over the last 7 days</p>
          </div>
          <div className="h-64 mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={moodData}>
                <defs>
                  <linearGradient id="colorVibe" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#8b5cf6' }}
                />
                <Area type="monotone" dataKey="vibe" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorVibe)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5">
          <div className="mb-6">
            <h3 className="text-xl font-display font-medium text-white">Topic Intensity</h3>
            <p className="text-sm text-slate-500">What's been dominating your entries</p>
          </div>
          <div className="space-y-6">
            {topicData.map((topic) => (
              <div key={topic.name} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300 font-medium">{topic.name}</span>
                  <span className="text-slate-500">{topic.value}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-aura-teal rounded-full" 
                    style={{ width: `${topic.value}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-8 rounded-3xl bg-gradient-to-br from-aura-purple/10 to-aura-teal/5 border border-white/5">
        <h3 className="text-xl font-display font-medium text-white mb-6">Activity Heatmap</h3>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 28 }).map((_, i) => (
            <div 
              key={i} 
              className={`aspect-square rounded-md ${
                i % 3 === 0 ? 'bg-aura-purple/40' : i % 5 === 0 ? 'bg-aura-teal/30' : 'bg-white/5'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between mt-4 text-[10px] uppercase tracking-widest font-bold text-slate-600">
          <span>Less Intense</span>
          <span>Highly Focused</span>
        </div>
      </div>
    </div>
  );
}
