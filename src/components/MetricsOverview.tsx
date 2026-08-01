import React from 'react';
import { motion } from 'motion/react';
import {
  MessageSquare,
  Bell,
  BellOff,
  Zap,
  ShieldAlert,
  Activity,
  UserCheck,
  Sparkles,
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';

interface MetricsOverviewProps {
  totalMessages: number;
  notifyCount: number;
  mutedCount: number;
  digestCount: number;
  scamCount: number;
  avgRiskScore: number;
  engagementScore: number;
  aiConfidencePct: number;
  onFilterChange?: (filter: string) => void;
  activeFilter?: string;
  theme?: 'dark' | 'light';
}

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({
  totalMessages,
  notifyCount,
  mutedCount,
  digestCount,
  scamCount,
  avgRiskScore,
  engagementScore,
  aiConfidencePct,
  onFilterChange,
  activeFilter,
  theme = 'dark',
}) => {
  const cards = [
    {
      id: 'all',
      title: 'Total Messages',
      value: totalMessages,
      subtext: '+100% processed',
      icon: MessageSquare,
      color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30',
      glow: 'shadow-blue-500/10',
      badge: 'Realtime Feed',
    },
    {
      id: 'notify',
      title: 'Notifications',
      value: notifyCount,
      subtext: `${Math.round((notifyCount / (totalMessages || 1)) * 100)}% of volume`,
      icon: Bell,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
      glow: 'shadow-emerald-500/10',
      badge: 'Push Immediate',
    },
    {
      id: 'mute',
      title: 'Muted Messages',
      value: mutedCount,
      subtext: `${Math.round((mutedCount / (totalMessages || 1)) * 100)}% noise suppressed`,
      icon: BellOff,
      color: 'from-rose-500/20 to-pink-500/20 text-rose-400 border-rose-500/30',
      glow: 'shadow-rose-500/10',
      badge: 'Silent Vault',
    },
    {
      id: 'high_priority',
      title: 'High Priority',
      value: notifyCount,
      subtext: 'Direct & Urgent',
      icon: Zap,
      color: 'from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30',
      glow: 'shadow-amber-500/10',
      badge: 'Zero Delay',
    },
    {
      id: 'scams',
      title: 'Scam Detection',
      value: scamCount,
      subtext: '100% Threat Blocked',
      icon: ShieldAlert,
      color: 'from-red-500/20 to-rose-600/20 text-rose-400 border-rose-500/40',
      glow: 'shadow-red-500/20',
      badge: 'Deterministic Safety',
    },
    {
      id: 'risk',
      title: 'Risk Score Index',
      value: `${(avgRiskScore * 10).toFixed(1)}/10`,
      subtext: 'Low Threat Environment',
      icon: Activity,
      color: 'from-cyan-500/20 to-sky-500/20 text-cyan-400 border-cyan-500/30',
      glow: 'shadow-cyan-500/10',
      badge: 'Safety Engine',
    },
    {
      id: 'engagement',
      title: 'User Engagement',
      value: `${engagementScore}%`,
      subtext: 'High Interaction Rate',
      icon: UserCheck,
      color: 'from-violet-500/20 to-purple-500/20 text-violet-400 border-violet-500/30',
      glow: 'shadow-violet-500/10',
      badge: 'Personalized',
    },
    {
      id: 'confidence',
      title: 'AI Confidence',
      value: `${aiConfidencePct}%`,
      subtext: 'Gemini 3.6 Flash',
      icon: Sparkles,
      color: 'from-indigo-500/20 to-cyan-500/20 text-indigo-300 border-indigo-500/30',
      glow: 'shadow-indigo-500/10',
      badge: 'Precision High',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.id;

        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.04 }}
            onClick={() => onFilterChange && onFilterChange(card.id)}
            className={`glass-card p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all duration-300 border ${
              isActive
                ? 'border-cyan-400/80 bg-slate-800/80 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/20'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            {/* Background Ambient Glow */}
            <div className={`absolute -right-8 -bottom-8 w-32 h-32 rounded-full blur-2xl opacity-20 bg-gradient-to-br ${card.color}`} />

            <div className="flex items-start justify-between relative z-10">
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                  {card.title}
                </span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
                    {card.value}
                  </span>
                </div>
              </div>

              <div className={`p-3 rounded-2xl bg-gradient-to-br ${card.color} border shadow-md group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs relative z-10">
              <span className="text-slate-400 text-[11px] font-medium flex items-center">
                <TrendingUp className="w-3 h-3 text-emerald-400 mr-1 inline" />
                {card.subtext}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/5 text-slate-300 border border-white/10">
                {card.badge}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
