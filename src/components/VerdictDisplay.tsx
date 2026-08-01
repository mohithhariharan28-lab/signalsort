import React, { useState } from 'react';
import { SignalSortDecision, EvidenceMessage } from '../types';
import {
  Bell,
  Archive,
  BellOff,
  ShieldAlert,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Info,
  ExternalLink,
  Target,
  Clock,
  Layers,
} from 'lucide-react';

interface VerdictDisplayProps {
  decision: SignalSortDecision | null;
  loading: boolean;
  historicalEvidencePool?: EvidenceMessage[];
}

export const VerdictDisplay: React.FC<VerdictDisplayProps> = ({
  decision,
  loading,
  historicalEvidencePool = [],
}) => {
  const [showTrace, setShowTrace] = useState(true);

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center min-h-[380px] shadow-sm relative overflow-hidden">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin mb-4" />
        <p className="text-indigo-600 font-bold text-sm tracking-wide">
          SignalSort AI Evaluating incoming message...
        </p>
        <p className="text-slate-500 text-xs mt-2 max-w-sm text-center">
          Analyzing safety indicators, quiet hours, group role, sender reputation, and user engagement history...
        </p>
      </div>
    );
  }

  if (!decision) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center min-h-[380px] text-center shadow-sm">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 text-slate-400">
          <Target className="w-6 h-6" />
        </div>
        <h3 className="text-slate-800 font-bold text-base mb-1">Awaiting Message Input</h3>
        <p className="text-slate-500 text-xs max-w-xs">
          Select a preset scenario on the left or customize parameters below to evaluate SignalSort’s decision engine.
        </p>
      </div>
    );
  }

  const { action, message_type, reason, confidence, evidence_message_ids, step_trace } = decision;

  // Action Theme Configuration
  const actionConfigs = {
    notify: {
      title: 'INTERRUPT RECEIVER NOW',
      badgeText: 'ACTION: NOTIFY',
      cardBg: 'bg-emerald-50/80',
      borderColor: 'border-emerald-200',
      textColor: 'text-emerald-800',
      icon: <Bell className="w-6 h-6 text-emerald-600" />,
      tagBg: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    },
    digest: {
      title: 'BUNDLE FOR DAILY DIGEST',
      badgeText: 'ACTION: DIGEST',
      cardBg: 'bg-amber-50/80',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-800',
      icon: <Archive className="w-6 h-6 text-amber-600" />,
      tagBg: 'bg-amber-100 text-amber-700 border-amber-300',
    },
    mute: {
      title: 'MUTE & VAULT MESSAGE',
      badgeText: 'ACTION: MUTE',
      cardBg: 'bg-rose-50/80',
      borderColor: 'border-rose-200',
      textColor: 'text-rose-800',
      icon: message_type === 'scam' ? <ShieldAlert className="w-6 h-6 text-rose-600" /> : <BellOff className="w-6 h-6 text-rose-600" />,
      tagBg: 'bg-rose-100 text-rose-700 border-rose-300',
    },
  };

  const currentConfig = actionConfigs[action] || actionConfigs.mute;

  // Split evidence IDs
  const evidenceIds = evidence_message_ids === 'none' || !evidence_message_ids
    ? []
    : evidence_message_ids.split(';').map(s => s.trim());

  // Match evidence messages from pool
  const matchedEvidenceMessages = historicalEvidencePool.filter(m => evidenceIds.includes(m.message_id));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
      {/* Action Header Banner */}
      <div className={`p-4 rounded-xl border ${currentConfig.cardBg} ${currentConfig.borderColor} flex items-center justify-between`}>
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-sm">
            {currentConfig.icon}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${currentConfig.tagBg}`}>
                {currentConfig.badgeText}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-slate-700 border border-slate-200 capitalize">
                Type: {message_type.replace('_', ' ')}
              </span>
            </div>
            <h2 className={`text-base font-bold tracking-tight mt-1 ${currentConfig.textColor}`}>
              {currentConfig.title}
            </h2>
          </div>
        </div>

        {/* Confidence Gauge */}
        <div className="text-right bg-white border border-slate-200 rounded-lg px-3 py-1.5 shadow-sm">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Confidence</p>
          <div className="flex items-center space-x-2 mt-0.5">
            <span className="text-base font-bold text-slate-800 font-mono">
              {Math.round(confidence * 100)}%
            </span>
            <div className="w-10 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
              <div
                className={`h-full rounded-full ${
                  confidence >= 0.8 ? 'bg-emerald-500' : confidence >= 0.6 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, confidence * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Decision Reason Callout */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Decision Rationale</p>
            <p className="text-xs text-slate-700 font-medium leading-relaxed">
              "{reason}"
            </p>
          </div>
        </div>
      </div>

      {/* Evidence Message Pool References */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Cited Evidence Message IDs
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            {evidenceIds.length > 0 ? `${evidenceIds.length} message(s) cited` : 'No historical citation'}
          </span>
        </div>

        {evidenceIds.length === 0 ? (
          <p className="text-xs text-slate-500 italic">
            "none" — No prior message history influenced this specific verdict (evaluated strictly on sender reputation or safety signals).
          </p>
        ) : (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap gap-2">
              {evidenceIds.map((id) => (
                <span
                  key={id}
                  className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
                >
                  #{id}
                </span>
              ))}
            </div>

            {matchedEvidenceMessages.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-200">
                <p className="text-[11px] text-slate-500 font-medium">Historical Messages Detail:</p>
                {matchedEvidenceMessages.map((msg) => (
                  <div key={msg.message_id} className="text-xs bg-white p-2.5 rounded-lg border border-slate-200 flex items-start justify-between shadow-xs">
                    <div>
                      <div className="flex items-center space-x-2 mb-0.5">
                        <span className="font-mono text-indigo-600 font-bold">{msg.message_id}</span>
                        <span className="text-slate-600 font-medium">({msg.sender_name})</span>
                        <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                      </div>
                      <p className="text-slate-600 italic">"{msg.text_snippet}"</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      msg.receiver_reaction === 'replied' || msg.receiver_reaction === 'opened'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}>
                      User {msg.receiver_reaction}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Decision Framework Trace Toggle */}
      <div className="border-t border-slate-200 pt-4">
        <button
          onClick={() => setShowTrace(!showTrace)}
          className="flex items-center justify-between w-full text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors py-1"
        >
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>3-Step Decision Framework Trace</span>
          </div>
          {showTrace ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showTrace && (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {/* Step 1 */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Step 1: Safety First
                </span>
                {step_trace?.step1_safety?.flagged ? (
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                )}
              </div>
              <p className="text-slate-600 leading-snug">
                {step_trace?.step1_safety?.notes || 'Evaluated scam, phishing, unverified sender reputation, and urgent money demands.'}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Step 2: Personalization
                </span>
                <Clock className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-slate-600 leading-snug">
                Trend: <span className="text-slate-800 font-semibold">{step_trace?.step2_personalization?.engagementTrend || 'User history matched'}</span>
              </p>
              {step_trace?.step2_personalization?.appliedOverrides?.map((ov, idx) => (
                <span key={idx} className="inline-block px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[10px] font-medium mr-1">
                  {ov}
                </span>
              ))}
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Step 3: Verdict
                </span>
                <span className={`font-mono font-bold uppercase ${currentConfig.textColor}`}>
                  {action}
                </span>
              </div>
              <p className="text-slate-600 leading-snug">
                {step_trace?.step3_verdict?.confidence_rationale || 'Final routing verdict synthesized from safety & personal engagement rules.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
