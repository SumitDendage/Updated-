import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StorageService, AuthService } from '../lib/storage';
import { UserProfile } from '../types';
import { format } from 'date-fns';
import { User as FirebaseUser } from 'firebase/auth';
import { LogOut, Palette } from 'lucide-react';

interface HeaderProps {
  user: FirebaseUser;
  profile: UserProfile | null;
}

export default function Header({ user, profile }: HeaderProps) {
  const toggleTheme = async () => {
    if (!profile) return;
    const newTheme = profile.theme === 'light-brown' ? 'dark' : 'light-brown';
    await StorageService.updateProfile(user.uid, { theme: newTheme });
  };

  return (
    <header className="p-12 pb-0 relative overflow-visible">
      <div className="big-typography absolute -top-4 -left-4 text-[120px] select-none uppercase">
        {format(new Date(), 'dd MMM')}
      </div>
      
      <div className="relative z-10 flex items-end justify-between">
        <div>
          <h2 className="text-sm font-medium text-aura-text/50 mt-1">
            {format(new Date(), 'EEEE, yyyy')}
          </h2>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={toggleTheme}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-aura-glass border border-aura-glass-border hover:border-aura-dim/30 text-aura-dim hover:text-aura-text transition-all"
            title="Toggle Theme"
          >
            <Palette size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">
              {profile?.theme === 'light-brown' ? 'Dark Mode' : 'Sepia Mode'}
            </span>
          </button>
          
          <div className="text-right">
            <span className="micro-label !text-aura-purple">Vibe Streak</span>
            <p className="text-2xl font-bold text-aura-text">{profile?.streak || 0}d</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full border border-aura-glass-border bg-aura-glass flex items-center justify-center text-xs font-bold text-aura-text shadow-xl">
              {profile?.name?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <button 
              onClick={() => AuthService.signOut()}
              className="p-2 rounded-full bg-aura-glass hover:bg-aura-glass/80 text-aura-dim hover:text-red-400 transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
