/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import EntryEditor from './components/EntryEditor';
import Analytics from './components/Analytics';
import HelpDesk from './components/HelpDesk';
import GrowthSection from './components/GrowthSection';
import IdeaLab from './components/IdeaLab';
import Memories from './components/Memories';
import Chat from './components/Chat';
import Settings from './components/Settings';
import CommandPalette from './components/CommandPalette';
import Auth from './components/Auth';
import { AuthService, StorageService } from './lib/storage';
import { User } from 'firebase/auth';
import { UserProfile } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = useState('journal');
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = AuthService.onAuthStateChange((user) => {
      setUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
      }
    });

    const handleShortcuts = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      
      const key = e.key.toLowerCase();
      const shortcuts: Record<string, string> = {
        'j': 'journal',
        'a': 'analytics',
        'g': 'growth',
        'i': 'ideas',
        'm': 'history'
      };

      if (shortcuts[key]) {
        e.preventDefault();
        setActiveTab(shortcuts[key]);
      }
    };

    window.addEventListener('keydown', handleShortcuts);
    return () => {
      unsubscribeAuth();
      window.removeEventListener('keydown', handleShortcuts);
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubscribeProfile = StorageService.subscribeToProfile(user.uid, (prof) => {
      setProfile(prof);
      setLoading(false);
    }, (error) => {
      console.error("Profile subscription error:", error);
      setLoading(false);
    });

    return () => unsubscribeProfile();
  }, [user]);

  if (loading) {
    return (
      <div className="h-screen bg-aura-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-aura-teal"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={() => {}} />;
  }

  const currentTheme = profile?.theme || 'dark';

  const renderContent = () => {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="h-full"
        >
          {(() => {
            switch (activeTab) {
              case 'journal': return <EntryEditor uid={user.uid} />;
              case 'chat': return <Chat uid={user.uid} />;
              case 'analytics': return <Analytics uid={user.uid} />;
              case 'growth': return <GrowthSection uid={user.uid} />;
              case 'ideas': return <IdeaLab uid={user.uid} />;
              case 'history': return <Memories uid={user.uid} />;
              case 'help': return <HelpDesk uid={user.uid} />;
              case 'settings': return <Settings uid={user.uid} profile={profile} />;
              default: return <EntryEditor uid={user.uid} />;
            }
          })()}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <div className={cn(
      "h-screen bg-aura-bg flex overflow-hidden font-sans transition-colors duration-500",
      currentTheme === 'light-brown' && "theme-light-brown"
    )}>
      <CommandPalette onNavigate={setActiveTab} />
      
      {/* Background Aura */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-aura-teal/5 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-aura-purple/5 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" 
             style={{ backgroundImage: `url('https://grainy-gradients.vercel.app/noise.svg')` }} />
      </div>

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        openAddMemory={() => setActiveTab('journal')} 
      />
      
      <main className="flex-1 ml-20 flex flex-col h-screen relative z-10 transition-all duration-300">
        <Header user={user} profile={profile} />
        
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
