import React, { useState } from 'react';
import { User, Bell, Shield, Palette, Save, LogOut } from 'lucide-react';
import { UserProfile } from '../types';
import { StorageService, AuthService } from '../lib/storage';
import { motion } from 'motion/react';

interface SettingsProps {
  uid: string;
  profile: UserProfile | null;
}

export default function Settings({ uid, profile }: SettingsProps) {
  const [name, setName] = useState(profile?.name || '');
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await StorageService.updateProfile(uid, { name });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="mb-12">
        <h1 className="text-4xl font-display font-semibold text-aura-text mb-2">Sanctuary Settings</h1>
        <p className="text-aura-dim uppercase tracking-[0.2em] text-xs">Configure your digital environment</p>
      </div>

      <div className="grid md:grid-cols-[240px,1fr] gap-12">
        {/* Navigation */}
        <div className="space-y-4">
          <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-aura-text text-aura-bg font-bold text-xs uppercase tracking-widest shadow-xl shadow-aura-text/5">
            <User size={16} />
            Profile
          </button>
          <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-aura-glass border border-aura-glass-border text-aura-dim font-bold text-xs uppercase tracking-widest hover:text-aura-text transition-colors">
            <Bell size={16} />
            Notifications
          </button>
          <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-aura-glass border border-aura-glass-border text-aura-dim font-bold text-xs uppercase tracking-widest hover:text-aura-text transition-colors">
            <Shield size={16} />
            Privacy
          </button>
        </div>

        {/* Content */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-aura p-8"
          >
            <h3 className="text-lg font-bold text-aura-text mb-6 pb-4 border-b border-aura-glass-border flex items-center gap-2">
              <User size={18} className="text-aura-teal" />
              Public Identity
            </h3>
            
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-aura-dim uppercase ml-1">Inner Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-aura-glass border border-aura-glass-border rounded-2xl px-5 py-4 text-aura-text focus:border-aura-teal/50 outline-none transition-all"
                  placeholder="Your name"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-aura-dim uppercase ml-1">E-Essence</label>
                <input
                  type="email"
                  value={profile?.email}
                  disabled
                  className="w-full bg-aura-glass border border-aura-glass-border rounded-2xl px-5 py-4 text-aura-dim cursor-not-allowed"
                />
                <p className="text-[10px] text-aura-dim/50 italic ml-1">Email cannot be changed.</p>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-aura-teal text-white font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? 'Synchronizing...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card-aura p-8 border-red-500/10"
          >
            <h3 className="text-lg font-bold text-red-400 mb-6 pb-4 border-b border-red-500/10 flex items-center gap-2">
              <LogOut size={18} />
              Danger Zone
            </h3>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-aura-text">Terminate Session</p>
                <p className="text-xs text-aura-dim">Sign out of your sanctuary and secure your data.</p>
              </div>
              <button
                onClick={() => AuthService.signOut()}
                className="px-6 py-3 rounded-xl border border-red-500/20 text-red-400 font-bold text-[10px] uppercase tracking-widest hover:bg-red-500/10 transition-all"
              >
                Sign Out
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
