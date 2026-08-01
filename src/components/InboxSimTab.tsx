import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { IncomingMessagePayload, SignalSortDecision } from '../types';
import { PRESET_SCENARIOS } from '../data/presets';
import { MessageDetailModal } from './MessageDetailModal';
import {
  Bell,
  Archive,
  BellOff,
  ShieldAlert,
  Sparkles,
  Zap,
  Filter,
  CheckCircle2,
  ChevronRight,
  Search,
  Clock,
  User,
  Building2,
  Volume2,
  Image as ImageIcon,
  AlertTriangle,
  Info
} from 'lucide-react';

interface InboxItem {
  payload: IncomingMessagePayload;
  decision: SignalSortDecision;
}

interface InboxSimTabProps {
  onEvaluate: (payload: IncomingMessagePayload) => Promise<SignalSortDecision>;
  theme?: 'dark' | 'light';
}

export const InboxSimTab: React.FC<InboxSimTabProps> = ({ onEvaluate, theme = 'dark' }) => {
  const [signalSortEnabled, setSignalSortEnabled] = useState(true);
  const [activeVault, setActiveVault] = useState<'all' | 'notify' | 'digest' | 'mute' | 'scam'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<InboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [inspectItem, setInspectItem] = useState<InboxItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load preset scenarios and evaluate
  useEffect(() => {
    let isMounted = true;
    const runInboxEvaluations = async () => {
      setLoading(true);
      const newItems: InboxItem[] = [];
      for (const preset of PRESET_SCENARIOS) {
        const dec = await onEvaluate(preset.payload);
        newItems.push({
          payload: preset.payload,
          decision: dec,
        });
      }
      if (isMounted) {
        setItems(newItems);
        setLoading(false);
      }
    };
    runInboxEvaluations();
    return () => {
      isMounted = false;
    };
  }, []);

  const notifyCount = items.filter((i) => i.decision.action === 'notify').length;
  const digestCount = items.filter((i) => i.decision.action === 'digest').length;
  const muteCount = items.filter((i) => i.decision.action === 'mute').length;
  const scamCount = items.filter((i) => i.decision.message_type === 'scam').length;

  const filteredItems = items.filter((item) => {
    // Vault filter
    if (signalSortEnabled && activeVault !== 'all') {
      if (activeVault === 'scam') {
        if (item.decision.message_type !== 'scam') return false;
      } else if (item.decision.action !== activeVault) {
        return false;
      }
    }

    // Text Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchText = item.payload.text.toLowerCase().includes(q);
      const matchSender = item.payload.sender.name.toLowerCase().includes(q);
      const matchReason = item.decision.reason.toLowerCase().includes(q);
      if (!matchText && !matchSender && !matchReason) return false;
    }

    return true;
  });

  const handleOpenDetail = (item: InboxItem) => {
    setInspectItem(item);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-white tracking-tight">Simulated Messaging Inbox Feed</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Live WhatsApp Stream
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Compare raw notification overload vs AI-curated serenity. Click any message to open the full Floating Glass Inspection Modal.
          </p>
        </div>

        {/* Master SignalSort Toggle */}
        <div className="flex items-center space-x-3 bg-slate-900/60 p-2 rounded-2xl border border-white/10 shrink-0">
          <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
            <Zap className={`w-4 h-4 ${signalSortEnabled ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span>AI SignalSort Router:</span>
          </span>
          <button
            onClick={() => setSignalSortEnabled(!signalSortEnabled)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md ${
              signalSortEnabled
                ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 hover:brightness-110 font-extrabold'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {signalSortEnabled ? 'ACTIVE (Curated Vaults)' : 'DISABLED (Raw Overload)'}
          </button>
        </div>
      </div>

      {/* Vault Tabs */}
      {signalSortEnabled && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => setActiveVault('all')}
            className={`p-4 rounded-2xl border transition-all text-left flex items-center justify-between cursor-pointer ${
              activeVault === 'all'
                ? 'glass-card border-cyan-400/80 bg-cyan-500/10 ring-2 ring-cyan-400/30'
                : 'glass-card border-white/10 hover:border-white/20'
            }`}
          >
            <div>
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400">All Messages</span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mt-0.5">Full Stream</h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-white/10 text-white">
              {items.length}
            </span>
          </button>

          <button
            onClick={() => setActiveVault('notify')}
            className={`p-4 rounded-2xl border transition-all text-left flex items-center justify-between cursor-pointer ${
              activeVault === 'notify'
                ? 'glass-card border-emerald-400/80 bg-emerald-500/10 ring-2 ring-emerald-400/30'
                : 'glass-card border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-emerald-400">Push Notify</span>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Interrupted</h3>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {notifyCount}
            </span>
          </button>

          <button
            onClick={() => setActiveVault('digest')}
            className={`p-4 rounded-2xl border transition-all text-left flex items-center justify-between cursor-pointer ${
              activeVault === 'digest'
                ? 'glass-card border-amber-400/80 bg-amber-500/10 ring-2 ring-amber-400/30'
                : 'glass-card border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Archive className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-amber-400">Daily Digest</span>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Deferred</h3>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {digestCount}
            </span>
          </button>

          <button
            onClick={() => setActiveVault('mute')}
            className={`p-4 rounded-2xl border transition-all text-left flex items-center justify-between cursor-pointer ${
              activeVault === 'mute'
                ? 'glass-card border-rose-400/80 bg-rose-500/10 ring-2 ring-rose-400/30'
                : 'glass-card border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <BellOff className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-rose-400">Silent Vault</span>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Muted / Scams</h3>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              {muteCount}
            </span>
          </button>
        </div>
      )}

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Filter messages by sender, text, keyword, or scam rule..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-xs placeholder:text-slate-500 font-sans border border-white/10"
        />
      </div>

      {/* Inbox Feed Cards Stream */}
      <div className="space-y-3">
        {loading ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-white/10 space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin mx-auto" />
            <p className="text-xs text-slate-400">Running AI evaluations across inbox messages...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-white/10 text-slate-400 text-xs">
            No messages found matching your filter criteria.
          </div>
        ) : (
          filteredItems.map((item, idx) => {
            const { payload, decision } = item;
            const action = decision.action;

            return (
              <motion.div
                key={payload.message_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                onClick={() => handleOpenDetail(item)}
                className="glass-card p-4 sm:p-5 rounded-2xl border border-white/10 hover:border-cyan-400/50 cursor-pointer transition-all duration-300 group flex items-start justify-between space-x-4 relative overflow-hidden"
              >
                <div className="flex items-start space-x-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-white/20 p-0.5 flex items-center justify-center text-white font-bold text-sm overflow-hidden shadow-md">
                      {payload.sender.avatar ? (
                        <img src={payload.sender.avatar} alt={payload.sender.name} className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        payload.sender.name.charAt(0)
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors truncate">
                        {payload.sender.name}
                      </span>
                      {payload.business?.verificationStatus === 'verified_green_badge' && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 inline" />
                      )}
                      {payload.group && (
                        <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20 shrink-0">
                          in {payload.group.name}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                      "{payload.text}"
                    </p>

                    <div className="flex items-center space-x-3 pt-1 text-[11px] text-slate-400 font-mono">
                      <span>ID: #{payload.message_id}</span>
                      <span>•</span>
                      <span>{new Date(payload.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {payload.attachment && (
                        <>
                          <span>•</span>
                          <span className="text-indigo-300 flex items-center space-x-1">
                            {payload.attachment.type === 'audio' ? <Volume2 className="w-3 h-3 inline mr-1" /> : <ImageIcon className="w-3 h-3 inline mr-1" />}
                            <span>{payload.attachment.type}</span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Action Badge & Click Trigger */}
                <div className="text-right shrink-0 space-y-2">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono font-bold uppercase border ${
                    action === 'notify'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : action === 'digest'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  }`}>
                    {action}
                  </span>
                  <p className="text-[10px] text-slate-400 font-mono group-hover:text-cyan-300 transition-colors flex items-center justify-end space-x-1">
                    <span>Inspect Trace</span>
                    <ChevronRight className="w-3 h-3" />
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Floating Glass Detail Modal */}
      <MessageDetailModal
        payload={inspectItem?.payload || null}
        decision={inspectItem?.decision || null}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        theme={theme}
      />
    </div>
  );
};
