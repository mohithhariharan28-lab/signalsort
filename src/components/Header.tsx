import React from 'react';
import { motion } from 'motion/react';
import {
  Zap,
  Sliders,
  Inbox,
  BarChart2,
  History,
  CheckCircle2,
  Terminal,
  Sparkles,
  Sun,
  Moon,
  ShieldCheck
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'evaluator' | 'inbox' | 'analytics' | 'history' | 'benchmark' | 'api';
  setActiveTab: (tab: 'evaluator' | 'inbox' | 'analytics' | 'history' | 'benchmark' | 'api') => void;
  apiSource: string;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  apiSource,
  theme,
  setTheme,
}) => {
  const tabs = [
    { id: 'evaluator', label: 'Live Evaluator', icon: Sliders },
    { id: 'inbox', label: 'Simulated Inbox', icon: Inbox },
    { id: 'analytics', label: 'AI Analytics', icon: BarChart2 },
    { id: 'history', label: 'Context & History', icon: History },
    { id: 'benchmark', label: 'Batch Suite', icon: CheckCircle2 },
    { id: 'api', label: 'JSON Studio', icon: Terminal },
  ] as const;

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 backdrop-blur-2xl shadow-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Brand */}
          <div className="flex items-center space-x-3.5">
            <div className="relative group cursor-pointer">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-cyan-500 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-400">
                  <Zap className="w-5 h-5 fill-cyan-400/20" />
                </div>
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full ring-2 ring-slate-950 animate-pulse" />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-black tracking-tight text-white font-sans">
                  Signal<span className="text-cyan-400">Sort</span>
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  v2.6 Enterprise
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">AI WhatsApp Notification Router</p>
            </div>
          </div>

          {/* Center Navigation Bar */}
          <nav className="hidden md:flex items-center space-x-1 p-1.5 rounded-2xl bg-slate-900/60 border border-white/10 backdrop-blur-xl relative">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer z-10 flex items-center space-x-2 ${
                    isActive ? 'text-cyan-300' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 bg-gradient-to-r from-indigo-500/30 via-cyan-500/30 to-blue-500/30 rounded-xl border border-cyan-400/40 shadow-md shadow-cyan-500/10 z-0"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Status & Theme Switcher */}
          <div className="flex items-center space-x-3">
            {/* AI Engine Status Pill */}
            <div className="hidden lg:flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-slate-900/60 border border-white/10 text-xs text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-mono text-[11px] font-bold text-cyan-300">
                {apiSource === 'gemini_3.6_flash' ? 'Gemini 3.6 Flash' : 'Local Deterministic Rules'}
              </span>
            </div>

            {/* Dark / Light Theme Toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2.5 rounded-2xl bg-slate-900/60 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer shadow-sm"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-white/10 overflow-x-auto text-xs space-x-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg font-bold shrink-0 flex items-center space-x-1 ${
                  isActive ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
