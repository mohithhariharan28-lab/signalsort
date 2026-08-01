import React, { useState } from 'react';
import { motion } from 'motion/react';
import { EvidenceMessage, MessageType } from '../types';
import { History, Plus, Trash2, CheckCircle2, MessageSquare, Clock, User, ShieldCheck } from 'lucide-react';

export const UserHistoryTab: React.FC = () => {
  const [historyLogs, setHistoryLogs] = useState<EvidenceMessage[]>([
    {
      message_id: 'msg_hist_101',
      timestamp: '2026-07-29T12:00:00Z',
      sender_name: 'TrendyApparel Official',
      message_type: 'promotion',
      text_snippet: 'Summer drop is here! Get 20% off your next item.',
      receiver_reaction: 'dismissed',
    },
    {
      message_id: 'msg_hist_102',
      timestamp: '2026-07-25T09:30:00Z',
      sender_name: 'TrendyApparel Official',
      message_type: 'promotion',
      text_snippet: 'Weekend deal alert: Free shipping on orders over $50.',
      receiver_reaction: 'dismissed',
    },
    {
      message_id: 'msg_hist_103',
      timestamp: '2026-07-21T18:00:00Z',
      sender_name: 'TrendyApparel Official',
      message_type: 'promotion',
      text_snippet: 'Don’t forget items in your cart!',
      receiver_reaction: 'muted',
    },
    {
      message_id: 'msg_hist_201',
      timestamp: '2026-07-20T19:15:00Z',
      sender_name: 'Mark Davis',
      message_type: 'event',
      text_snippet: 'Are you free for coffee tomorrow afternoon?',
      receiver_reaction: 'replied',
    },
    {
      message_id: 'msg_hist_301',
      timestamp: '2026-08-01T09:00:00Z',
      sender_name: 'Mom',
      message_type: 'personal',
      text_snippet: 'Good morning sweetie! Have a great day at work.',
      receiver_reaction: 'replied',
    },
  ]);

  const [newLog, setNewLog] = useState<Partial<EvidenceMessage>>({
    sender_name: '',
    message_type: 'promotion',
    text_snippet: '',
    receiver_reaction: 'dismissed',
  });

  const handleAddLog = () => {
    if (!newLog.sender_name || !newLog.text_snippet) return;
    const created: EvidenceMessage = {
      message_id: `msg_hist_${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      sender_name: newLog.sender_name,
      message_type: (newLog.message_type as MessageType) || 'promotion',
      text_snippet: newLog.text_snippet,
      receiver_reaction: newLog.receiver_reaction as any,
    };
    setHistoryLogs([created, ...historyLogs]);
    setNewLog({ sender_name: '', message_type: 'promotion', text_snippet: '', receiver_reaction: 'dismissed' });
  };

  const handleReactionChange = (id: string, newReaction: any) => {
    setHistoryLogs(
      historyLogs.map((item) => (item.message_id === id ? { ...item, receiver_reaction: newReaction } : item))
    );
  };

  const handleDeleteLog = (id: string) => {
    setHistoryLogs(historyLogs.filter((item) => item.message_id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/15">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Receiver Engagement History & Evidence Pool</h2>
            <p className="text-xs text-slate-300 mt-1">
              SignalSort tracks past receiver reactions (opened, replied, dismissed, muted) to build individualized context models.
            </p>
          </div>
        </div>
      </div>

      {/* Add Custom Log */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
        <h3 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Add Custom Historical Reaction Entry</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Sender Name (e.g., TrendyApparel)"
            value={newLog.sender_name || ''}
            onChange={(e) => setNewLog({ ...newLog, sender_name: e.target.value })}
            className="glass-input px-3.5 py-2.5 rounded-xl text-xs border border-white/10"
          />

          <select
            value={newLog.message_type || 'promotion'}
            onChange={(e) => setNewLog({ ...newLog, message_type: e.target.value as any })}
            className="glass-input px-3.5 py-2.5 rounded-xl text-xs border border-white/10 bg-slate-900"
          >
            <option value="promotion">Promotion</option>
            <option value="personal">Personal</option>
            <option value="event">Event</option>
            <option value="payment">Payment</option>
            <option value="business_update">Business Update</option>
            <option value="forward">Forward</option>
          </select>

          <input
            type="text"
            placeholder="Message Snippet"
            value={newLog.text_snippet || ''}
            onChange={(e) => setNewLog({ ...newLog, text_snippet: e.target.value })}
            className="glass-input px-3.5 py-2.5 rounded-xl text-xs border border-white/10"
          />

          <select
            value={newLog.receiver_reaction || 'dismissed'}
            onChange={(e) => setNewLog({ ...newLog, receiver_reaction: e.target.value as any })}
            className="glass-input px-3.5 py-2.5 rounded-xl text-xs border border-white/10 bg-slate-900"
          >
            <option value="opened">Opened</option>
            <option value="replied">Replied</option>
            <option value="dismissed">Dismissed / Ignored</option>
            <option value="muted">Muted</option>
            <option value="reported">Reported</option>
          </select>
        </div>

        <button
          onClick={handleAddLog}
          className="px-5 py-2.5 rounded-xl glass-button text-white font-bold text-xs shadow-md cursor-pointer"
        >
          Save Historical Log Entry
        </button>
      </div>

      {/* History Table */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
            Active Historical Evidence Pool ({historyLogs.length})
          </span>
          <span className="text-xs text-slate-400 font-mono">Evidence Memory Citation Pool</span>
        </div>

        <div className="divide-y divide-white/5">
          {historyLogs.map((log) => (
            <div key={log.message_id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-white/5 transition-colors">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-cyan-300 font-bold text-xs">#{log.message_id}</span>
                  <span className="font-bold text-sm text-white">{log.sender_name}</span>
                  <span className="text-[10px] text-slate-400 bg-white/10 px-2 py-0.5 rounded-full border border-white/10 capitalize">
                    {log.message_type}
                  </span>
                </div>
                <p className="text-xs text-slate-300 italic font-sans">"{log.text_snippet}"</p>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                <select
                  value={log.receiver_reaction}
                  onChange={(e) => handleReactionChange(log.message_id, e.target.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold uppercase border bg-slate-900 ${
                    log.receiver_reaction === 'replied' || log.receiver_reaction === 'opened'
                      ? 'text-emerald-300 border-emerald-500/30'
                      : 'text-rose-300 border-rose-500/30'
                  }`}
                >
                  <option value="opened">Opened</option>
                  <option value="replied">Replied</option>
                  <option value="dismissed">Dismissed</option>
                  <option value="muted">Muted</option>
                  <option value="reported">Reported</option>
                </select>

                <button
                  onClick={() => handleDeleteLog(log.message_id)}
                  className="p-2 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
