import React, { useState } from 'react';
import { AuthService } from '../lib/storage';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: () => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await AuthService.signIn(email, password);
      } else {
        await AuthService.signUp(email, password, name);
      }
      onAuthSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-aura-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-aura-teal/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] bg-aura-purple/10 blur-[100px] rounded-full animate-pulse delay-700" />
        <div className="absolute -bottom-[10%] left-[20%] w-[60%] h-[50%] bg-aura-teal/5 blur-[150px] rounded-full animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Hero Content */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-aura-glass border border-aura-glass-border">
            <Sparkles className="w-4 h-4 text-aura-teal" />
            <span className="text-xs font-bold uppercase tracking-widest text-aura-teal">Your Digital Sanctuary</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-display font-semibold text-aura-text leading-[1.1]">
            Unlock the <span className="text-transparent bg-clip-text bg-gradient-to-r from-aura-teal to-aura-purple">Wisdom</span> of your subconscious.
          </h1>
          
          <p className="text-xl text-aura-dim leading-relaxed max-w-lg">
            AuraJournal captures your daily logs, dreams, and sparks of inspiration, providing AI-driven insights to help you grow every single day.
          </p>

          <div className="flex flex-wrap gap-6 pt-4">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-aura-text font-display">100%</span>
              <span className="text-xs text-aura-dim uppercase tracking-widest">Private</span>
            </div>
            <div className="w-px h-10 bg-aura-glass-border" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-aura-text font-display">Deep</span>
              <span className="text-xs text-aura-dim uppercase tracking-widest">Insights</span>
            </div>
            <div className="w-px h-10 bg-aura-glass-border" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-aura-text font-display">Endless</span>
              <span className="text-xs text-aura-dim uppercase tracking-widest">Growth</span>
            </div>
          </div>
        </motion.div>

        {/* Auth Form Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-aura p-8 md:p-12"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-aura-text mb-2">
              {isLogin ? 'Welcome Back' : 'Join the Collective'}
            </h2>
            <p className="text-aura-dim text-sm uppercase tracking-widest">
              {isLogin ? 'Resume your journey' : 'Start your conscious evolution'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-aura-dim uppercase ml-1">Name</label>
                <input
                  type="text"
                  placeholder="Aria Echo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-aura-glass border border-aura-glass-border rounded-2xl px-5 py-4 text-aura-text placeholder:text-aura-dim/20 focus:border-aura-teal/50 outline-none transition-all"
                  required
                />
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-aura-dim uppercase ml-1">Email</label>
              <input
                type="email"
                placeholder="aura@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-aura-glass border border-aura-glass-border rounded-2xl px-5 py-4 text-aura-text placeholder:text-aura-dim/20 focus:border-aura-teal/50 outline-none transition-all"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-aura-dim uppercase ml-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-aura-glass border border-aura-glass-border rounded-2xl px-5 py-4 text-aura-text placeholder:text-aura-dim/20 focus:border-aura-teal/50 outline-none transition-all"
                required
              />
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center"
              >
                {error}
              </motion.div>
            )}

            <button
              disabled={loading}
              className="w-full bg-aura-text text-aura-bg font-bold py-5 rounded-2xl mt-4 uppercase tracking-[0.2em] text-xs disabled:opacity-50 transition-all hover:bg-white active:scale-95 shadow-xl shadow-aura-text/5"
            >
              {loading ? 'Processing...' : isLogin ? 'Access Sanctuary' : 'Initialize Aura'}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-aura-dim font-medium uppercase tracking-widest">
            {isLogin ? "Need an invitation? " : "Already initialized? "}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-aura-teal hover:text-white transition-colors cursor-pointer"
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
