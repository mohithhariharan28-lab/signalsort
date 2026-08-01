import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Zap,
  Clock,
  User,
  Building2,
  Users,
  Volume2,
  Image as ImageIcon,
  QrCode,
  FileText,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Lock,
  MessageSquare,
  Activity,
  Award,
  Link,
  Info
} from 'lucide-react';
import { IncomingMessagePayload, SignalSortDecision } from '../types';

interface MessageDetailModalProps {
  payload: IncomingMessagePayload | null;
  decision: SignalSortDecision | null;
  isOpen: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
}

export const MessageDetailModal: React.FC<MessageDetailModalProps> = ({
  payload,
  decision,
  isOpen,
  onClose,
  theme = 'dark',
}) => {
  const [showJson, setShowJson] = useState(false);

  if (!isOpen || !payload || !decision) return null;

  const action = decision.action;
  const isScam = decision.message_type === 'scam' || action === 'mute';

  const actionColors = {
    notify: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    digest: 'from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30 bg-amber-500/10',
    mute: 'from-rose-500/20 to-red-500/20 text-rose-400 border-rose-500/30 bg-rose-500/10',
  };

  const confidencePct = Math.round((decision.confidence || 0.8) * 100);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-4xl glass-panel rounded-3xl p-6 sm:p-8 space-y-6 z-10 my-8 max-h-[90vh] overflow-y-auto border border-white/15 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)]"
        >
          {/* Header Row */}
          <div className="flex items-start justify-between border-b border-white/10 pb-5">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border border-white/20 p-0.5 flex items-center justify-center text-white font-bold text-lg overflow-hidden shadow-lg">
                  {payload.sender.avatar ? (
                    <img src={payload.sender.avatar} alt={payload.sender.name} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    payload.sender.name.charAt(0)
                  )}
                </div>
                {payload.sender.isContact && (
                  <span className="absolute -bottom-1 -right-1 p-1 rounded-full bg-emerald-500 text-slate-950 shadow-md ring-2 ring-slate-950">
                    <User className="w-3 h-3" />
                  </span>
                )}
              </div>

              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-bold text-white tracking-tight">{payload.sender.name}</h3>
                  {payload.business?.verificationStatus === 'verified_green_badge' && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Business
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-3 text-xs text-slate-400 mt-1 font-mono">
                  <span>ID: #{payload.message_id}</span>
                  <span>•</span>
                  <span>{new Date(payload.timestamp).toLocaleString()}</span>
                  {payload.group && (
                    <>
                      <span>•</span>
                      <span className="text-cyan-400">Group: {payload.group.name}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white border border-white/10 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Action Verdict Pill Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-2xl border bg-gradient-to-r ${actionColors[action]} flex items-center justify-between`}>
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider opacity-80 font-bold">SignalSort Action</span>
                <h4 className="text-base font-black uppercase tracking-wide">{action}</h4>
              </div>
              <div className="p-2.5 rounded-xl bg-white/10 border border-white/20">
                {action === 'notify' ? <Zap className="w-6 h-6 text-emerald-400" /> : action === 'digest' ? <Clock className="w-6 h-6 text-amber-400" /> : <ShieldAlert className="w-6 h-6 text-rose-400" />}
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur-md flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold">Category</span>
                <h4 className="text-base font-bold text-white capitalize">{decision.message_type.replace('_', ' ')}</h4>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {payload.forwarded_count > 0 ? `${payload.forwarded_count}x Forwarded` : 'Direct'}
              </span>
            </div>

            <div className="p-4 rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur-md flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold">AI Confidence</span>
                <div className="flex items-center space-x-2">
                  <h4 className="text-base font-bold text-cyan-400 font-mono">{confidencePct}%</h4>
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                </div>
              </div>
              {/* Mini Confidence Ring */}
              <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 flex items-center justify-center font-mono text-xs font-bold text-cyan-300">
                {confidencePct}%
              </div>
            </div>
          </div>

          {/* Message Text Content */}
          <div className="glass-card p-5 rounded-2xl space-y-3 border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-300 flex items-center space-x-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>Message Body</span>
              </span>
              {payload.containsDirectMention && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  @User Mention Detected
                </span>
              )}
            </div>
            <p className="text-sm text-slate-100 leading-relaxed font-sans bg-black/30 p-4 rounded-xl border border-white/5">
              "{payload.text}"
            </p>

            {/* Media Attachment View */}
            {payload.attachment && (
              <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/20 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-indigo-300">
                  {payload.attachment.type === 'audio' ? <Volume2 className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                  <span className="uppercase">Attached {payload.attachment.type} Media</span>
                </div>
                <p className="text-xs text-slate-300 italic">{payload.attachment.description}</p>
              </div>
            )}
          </div>

          {/* Business & Risk Context Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Business Trust Score */}
            <div className="glass-card p-5 rounded-2xl space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-1.5">
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>Sender / Business Verification</span>
              </h4>
              {payload.business ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Organization:</span>
                    <span className="text-white font-bold">{payload.business.name}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Domain:</span>
                    <span className="text-cyan-300 font-mono">{payload.business.domain}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Account Age:</span>
                    <span className="text-slate-200">{payload.business.accountAgeDays} days</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Total User Reports:</span>
                    <span className={payload.business.reportCountTotal > 10 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                      {payload.business.reportCountTotal} reports
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Type:</span>
                    <span className="text-white font-bold">{payload.sender.isContact ? 'Saved Contact' : 'Unknown Individual'}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Phone:</span>
                    <span className="text-slate-300 font-mono">{payload.sender.phone || 'N/A'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Receiver Profile & Quiet Hours */}
            <div className="glass-card p-5 rounded-2xl space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Receiver Profile Context</span>
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-400">Receiver Name:</span>
                  <span className="text-white font-bold">{payload.receiverProfile.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-400">Quiet Hours Setting:</span>
                  <span className="text-slate-200 font-mono">{payload.receiverProfile.quietHoursRange}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Quiet Hours Active Now:</span>
                  <span className={payload.receiverProfile.quietHoursActive ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                    {payload.receiverProfile.quietHoursActive ? 'ACTIVE (Muted/Digest Mode)' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Decision Rationale Trace */}
          <div className="glass-card p-6 rounded-2xl space-y-3 border border-indigo-500/30 bg-indigo-950/20">
            <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase text-indigo-300">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Routing Explanation</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-sans font-medium">
              "{decision.reason}"
            </p>
            {decision.evidence_message_ids && decision.evidence_message_ids !== 'none' && (
              <div className="pt-2 text-xs text-slate-400 flex items-center space-x-2">
                <span>Evidence Message Citation:</span>
                <span className="px-2.5 py-0.5 rounded font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {decision.evidence_message_ids}
                </span>
              </div>
            )}
          </div>

          {/* Raw JSON Toggle */}
          <div className="pt-2 border-t border-white/10">
            <button
              onClick={() => setShowJson(!showJson)}
              className="flex items-center space-x-2 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{showJson ? 'Hide Raw JSON Payload' : 'View Raw JSON Payload'}</span>
              {showJson ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showJson && (
              <motion.pre
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 p-4 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-cyan-300 overflow-x-auto max-h-60"
              >
                {JSON.stringify({ payload, decision }, null, 2)}
              </motion.pre>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
