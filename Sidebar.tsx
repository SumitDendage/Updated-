import React from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Target, 
  Lightbulb, 
  BarChart3, 
  History, 
  HelpCircle,
  Settings as SettingsIcon,
  Plus,
  MessageSquare
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openAddMemory: () => void;
}

const navItems = [
  { id: 'journal', label: 'Journal', icon: BookOpen, shortcut: '⌘J' },
  { id: 'chat', label: 'Chat', icon: MessageSquare, shortcut: '⌘C' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, shortcut: '⌘A' },
  { id: 'growth', label: 'Growth', icon: Target, shortcut: '⌘G' },
  { id: 'ideas', label: 'Ideas', icon: Lightbulb, shortcut: '⌘I' },
  { id: 'history', label: 'Memories', icon: History, shortcut: '⌘M' },
];

export default function Sidebar({ activeTab, setActiveTab, openAddMemory }: SidebarProps) {
  return (
    <aside className="w-20 border-r border-aura-glass-border bg-black/20 flex flex-col items-center py-10 gap-10 h-screen fixed left-0 top-0 z-50">
      <div className="flex flex-col items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-aura-teal to-aura-purple flex items-center justify-center p-2 mb-2">
          <Sparkles className="w-full h-full text-white" />
        </div>
        <button 
          title="New Soul Moment"
          className="w-12 h-12 rounded-xl bg-aura-text text-aura-bg flex items-center justify-center shadow-lg shadow-white/5 hover:scale-105 active:scale-95 transition-all"
          onClick={openAddMemory}
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex flex-col gap-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            title={item.label}
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group relative",
              activeTab === item.id 
                ? "bg-aura-text text-aura-bg shadow-lg" 
                : "text-aura-dim hover:text-aura-text bg-aura-glass border border-aura-glass-border hover:border-aura-text/20"
            )}
          >
            <item.icon className="w-5 h-5" />
            <div className="absolute left-16 px-3 py-1.5 rounded-lg bg-aura-text text-aura-bg shadow-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap translate-x-[-10px] group-hover:translate-x-0">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
                <span className="text-[9px] font-mono opacity-40 border-l border-aura-bg/10 pl-2">{item.shortcut}</span>
              </div>
            </div>
          </button>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <button 
          onClick={() => setActiveTab('help')}
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
            activeTab === 'help' ? "bg-aura-purple text-white shadow-lg shadow-aura-purple/20" : "text-aura-dim hover:text-aura-text bg-aura-glass border border-aura-glass-border"
          )}
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
            activeTab === 'settings' ? "bg-aura-text text-aura-bg shadow-lg shadow-aura-text/20" : "text-aura-dim hover:text-aura-text bg-aura-glass border border-aura-glass-border"
          )}
        >
          <SettingsIcon className="w-5 h-5" />
        </button>
      </div>
    </aside>
  );
}
