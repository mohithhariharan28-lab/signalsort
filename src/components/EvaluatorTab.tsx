import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { IncomingMessagePayload, SignalSortDecision } from '../types';
import { PRESET_SCENARIOS } from '../data/presets';
import { MessageDetailModal } from './MessageDetailModal';
import {
  Sliders,
  Sparkles,
  Zap,
  Play,
  RotateCcw,
  CheckCircle2,
  ShieldAlert,
  Clock,
  User,
  Building2,
  Users,
  Volume2,
  Image as ImageIcon,
  FileCode,
  Info
} from 'lucide-react';

interface EvaluatorTabProps {
  onEvaluate: (payload: IncomingMessagePayload) => Promise<SignalSortDecision>;
  loading: boolean;
  theme?: 'dark' | 'light';
}

export const EvaluatorTab: React.FC<EvaluatorTabProps> = ({ onEvaluate, loading, theme = 'dark' }) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(PRESET_SCENARIOS[0].id);
  const [payload, setPayload] = useState<IncomingMessagePayload>(PRESET_SCENARIOS[0].payload);
  const [decision, setDecision] = useState<SignalSortDecision | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Auto-run evaluation on initial load and preset change
  useEffect(() => {
    const found = PRESET_SCENARIOS.find((p) => p.id === selectedPresetId);
    const targetPayload = found ? found.payload : payload;
    onEvaluate(targetPayload).then((res) => setDecision(res));
  }, [selectedPresetId]);

  // Load Preset
  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = PRESET_SCENARIOS.find((p) => p.id === presetId);
    if (found) {
      setPayload(found.payload);
    }
  };

  // Run Evaluation
  const handleRunEvaluation = async () => {
    const result = await onEvaluate(payload);
    setDecision(result);
  };

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/15 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5" />
                <span>Interactive AI Workbench</span>
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Live Notification Decision Evaluator
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Test incoming WhatsApp payloads against SignalSort's multi-tier router engine. Synthesizes user quiet hours, relationship history, scam risk rules, and Gemini 3.6 Flash reasoning.
            </p>
          </div>

          <button
            onClick={handleRunEvaluation}
            disabled={loading}
            className="px-6 py-3.5 rounded-2xl glass-button text-white font-extrabold text-sm flex items-center space-x-2.5 cursor-pointer disabled:opacity-50 shrink-0 shadow-lg shadow-indigo-500/25"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Evaluating...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run SignalSort Evaluation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Scenario Presets Selector */}
      <div className="space-y-3">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
          Select Preset Evaluation Scenario:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_SCENARIOS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset.id)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'glass-card border-cyan-400/80 bg-cyan-500/10 ring-2 ring-cyan-400/30'
                    : 'glass-card border-white/10 hover:border-white/20'
                }`}
              >
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white tracking-wide truncate">{preset.title}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug">{preset.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Payload Configuration & Results Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Editors */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-3xl space-y-5 border border-white/10">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-mono flex items-center space-x-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Incoming Payload Configuration</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Message ID: #{payload.message_id}</span>
          </div>

          {/* Message Text Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Message Text Body:</label>
            <textarea
              rows={3}
              value={payload.text}
              onChange={(e) => setPayload({ ...payload, text: e.target.value })}
              className="w-full glass-input p-3 rounded-xl text-xs font-sans leading-relaxed border border-white/10"
            />
          </div>

          {/* Sender & Context Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Sender Name:</label>
              <input
                type="text"
                value={payload.sender.name}
                onChange={(e) => setPayload({ ...payload, sender: { ...payload.sender, name: e.target.value } })}
                className="w-full glass-input p-2.5 rounded-xl text-xs border border-white/10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Forwarded Count:</label>
              <input
                type="number"
                value={payload.forwarded_count}
                onChange={(e) => setPayload({ ...payload, forwarded_count: parseInt(e.target.value) || 0 })}
                className="w-full glass-input p-2.5 rounded-xl text-xs font-mono border border-white/10"
              />
            </div>
          </div>

          {/* Receiver Profile Toggles */}
          <div className="glass-card p-4 rounded-2xl space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              Receiver Context Toggles
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center space-x-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payload.receiverProfile.quietHoursActive}
                  onChange={(e) =>
                    setPayload({
                      ...payload,
                      receiverProfile: { ...payload.receiverProfile, quietHoursActive: e.target.checked },
                    })
                  }
                  className="rounded border-white/20 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
                />
                <span>Active Quiet Hours (22:00 - 07:00)</span>
              </label>

              <label className="flex items-center space-x-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payload.containsDirectMention}
                  onChange={(e) => setPayload({ ...payload, containsDirectMention: e.target.checked })}
                  className="rounded border-white/20 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
                />
                <span>Direct @Mention Present</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Live Decision Result Output */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl space-y-6 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="border-b border-white/10 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-mono flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Evaluation Output</span>
              </h3>
              {decision && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Ready
                </span>
              )}
            </div>

            {decision ? (
              <div className="space-y-5 mt-4">
                {/* Action Card */}
                <div className={`p-5 rounded-2xl border flex items-center justify-between ${
                  decision.action === 'notify'
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : decision.action === 'digest'
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                }`}>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider opacity-80 font-bold">SignalSort Verdict</span>
                    <h4 className="text-2xl font-black uppercase tracking-wider">{decision.action}</h4>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/10 border border-white/20">
                    {decision.action === 'notify' ? <Zap className="w-8 h-8 text-emerald-400" /> : decision.action === 'digest' ? <Clock className="w-8 h-8 text-amber-400" /> : <ShieldAlert className="w-8 h-8 text-rose-400" />}
                  </div>
                </div>

                {/* Category & Confidence */}
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="glass-card p-3.5 rounded-xl space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase font-bold">Category</span>
                    <p className="text-white font-bold capitalize">{decision.message_type}</p>
                  </div>
                  <div className="glass-card p-3.5 rounded-xl space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase font-bold">AI Confidence</span>
                    <p className="text-cyan-400 font-bold">{Math.round((decision.confidence || 0.8) * 100)}%</p>
                  </div>
                </div>

                {/* Reasoning Box */}
                <div className="glass-card p-4 rounded-xl space-y-1 border border-indigo-500/30">
                  <span className="text-[10px] font-mono font-bold uppercase text-indigo-300">AI Rationale</span>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    "{decision.reason}"
                  </p>
                </div>

                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition-all cursor-pointer"
                >
                  Open Full Glass Inspection View
                </button>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 text-xs space-y-2">
                <Sliders className="w-8 h-8 mx-auto text-slate-500" />
                <p>Click "Run SignalSort Evaluation" to execute the multi-step AI routing engine.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Glass Detail Modal */}
      <MessageDetailModal
        payload={payload}
        decision={decision}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        theme={theme}
      />
    </div>
  );
};
