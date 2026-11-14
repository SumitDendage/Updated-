import React, { useState, useEffect } from 'react';
import { 
  Search, 
  BookOpen, 
  BarChart3, 
  Target, 
  Lightbulb, 
  History, 
  HelpCircle,
  Hash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface CommandPaletteProps {
  onNavigate: (tab: string) => void;
}

const commands = [
  { id: 'journal', label: 'Journal', icon: BookOpen, shortcut: 'J' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, shortcut: 'A' },
  { id: 'growth', label: 'Growth', icon: Target, shortcut: 'G' },
  { id: 'ideas', label: 'Idea Lab', icon: Lightbulb, shortcut: 'I' },
  { id: 'history', label: 'Memories', icon: History, shortcut: 'M' },
  { id: 'help', label: 'Help Desk', icon: HelpCircle, shortcut: '?' },
];

export default function CommandPalette({ onNavigate }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredCommands = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(search.toLowerCase())
  );

  const handleAction = (id: string) => {
    onNavigate(id);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/4 left-1/2 -translate-x-1/2 w-full max-w-lg z-[101] bg-aura-bg border border-aura-glass-border rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-4 border-b border-aura-glass-border flex items-center gap-3">
              <Search className="w-5 h-5 text-aura-dim" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search commands or entries..."
                className="flex-1 bg-transparent border-none outline-none text-aura-text placeholder:text-aura-dim/40 py-1"
              />
              <div className="px-2 py-1 rounded bg-aura-glass border border-aura-glass-border text-[10px] text-aura-dim font-bold">
                ESC
              </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto p-2">
              {filteredCommands.length > 0 ? (
                filteredCommands.map((cmd, idx) => (
                  <button
                    key={cmd.id}
                    onClick={() => handleAction(cmd.id)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl transition-all text-left",
                      idx === selectedIndex ? "bg-aura-glass text-aura-text" : "text-aura-dim hover:bg-aura-glass/50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <cmd.icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{cmd.label}</span>
                    </div>
                    <div className="text-[10px] font-mono opacity-40">
                      {cmd.shortcut}
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center text-aura-dim text-sm italic">
                  No matching commands found.
                </div>
              )}
            </div>

            <div className="p-3 bg-black/5 border-t border-aura-glass-border flex items-center justify-between">
              <div className="flex gap-4">
                <div className="flex items-center gap-1.5 text-[10px] text-aura-dim uppercase tracking-widest font-bold">
                  <Hash className="w-3 h-3" />
                  Jump to
                </div>
              </div>
              <p className="text-[10px] text-aura-dim/40 font-medium">Tip: Use ⌘K to open anytime</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
