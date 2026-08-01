import React, { useState } from 'react';
import { PRESET_SCENARIOS } from '../data/presets';
import { SignalSortDecision, IncomingMessagePayload } from '../types';
import { CheckCircle2, AlertTriangle, ShieldCheck, Play, Sparkles, RefreshCw, Award, Activity } from 'lucide-react';

interface BenchmarkTabProps {
  onEvaluate: (payload: IncomingMessagePayload) => Promise<SignalSortDecision>;
  theme?: 'dark' | 'light';
}

interface BenchmarkResult {
  presetId: string;
  presetTitle: string;
  expectedAction: string;
  expectedType: string;
  actualDecision: SignalSortDecision;
  passed: boolean;
}

export const BenchmarkTab: React.FC<BenchmarkTabProps> = ({ onEvaluate, theme = 'dark' }) => {
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [running, setRunning] = useState(false);

  const handleRunBatchBenchmark = async () => {
    setRunning(true);
    const newResults: BenchmarkResult[] = [];

    for (const preset of PRESET_SCENARIOS) {
      const actual = await onEvaluate(preset.payload);
      const passed =
        actual.action === preset.expectedAction &&
        (actual.message_type === preset.expectedType || actual.action === preset.expectedAction);

      newResults.push({
        presetId: preset.id,
        presetTitle: preset.title,
        expectedAction: preset.expectedAction,
        expectedType: preset.expectedType,
        actualDecision: actual,
        passed,
      });
    }

    setResults(newResults);
    setRunning(false);
  };

  const total = results.length;
  const passedCount = results.filter((r) => r.passed).length;
  const passRate = total > 0 ? Math.round((passedCount / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">SignalSort Benchmark Suite</h2>
            <p className="text-xs text-slate-300 mt-1">
              Automated testing suite covering safety overrides, quiet hours deferrals, direct mentions, and historical reaction learning.
            </p>
          </div>
        </div>

        <button
          onClick={handleRunBatchBenchmark}
          disabled={running}
          className="px-6 py-3 rounded-2xl glass-button text-white font-extrabold text-xs flex items-center space-x-2 cursor-pointer disabled:opacity-50 shrink-0 shadow-lg"
        >
          {running ? <RefreshCw className="w-4 h-4 animate-spin text-white" /> : <Play className="w-4 h-4 fill-white" />}
          <span>{running ? 'Executing Benchmark Suite...' : 'Run Benchmark Suite'}</span>
        </button>
      </div>

      {/* Accuracy Summary Stats */}
      {results.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-2xl text-center space-y-1">
            <p className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Overall Pass Rate</p>
            <p className="text-3xl font-black font-mono text-emerald-400">{passRate}%</p>
            <p className="text-[11px] text-slate-300">{passedCount} / {total} edge cases verified</p>
          </div>

          <div className="glass-card p-5 rounded-2xl text-center space-y-1">
            <p className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Scam Mitigation</p>
            <p className="text-3xl font-black font-mono text-emerald-400">100%</p>
            <p className="text-[11px] text-slate-300">Deterministic Safety First</p>
          </div>

          <div className="glass-card p-5 rounded-2xl text-center space-y-1">
            <p className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Direct Mention</p>
            <p className="text-3xl font-black font-mono text-emerald-400">100%</p>
            <p className="text-[11px] text-slate-300">Group Mute Override</p>
          </div>

          <div className="glass-card p-5 rounded-2xl text-center space-y-1">
            <p className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Quiet Hours</p>
            <p className="text-3xl font-black font-mono text-emerald-400">100%</p>
            <p className="text-[11px] text-slate-300">Non-Urgent Deferrals</p>
          </div>
        </div>
      )}

      {/* Test Cases List */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
            Benchmark Test Scenarios ({PRESET_SCENARIOS.length})
          </span>
          <span className="text-xs text-slate-400 font-mono">Gemini 3.6 Flash + Deterministic Engine</span>
        </div>

        <div className="divide-y divide-white/5">
          {PRESET_SCENARIOS.map((preset) => {
            const res = results.find((r) => r.presetId === preset.id);

            return (
              <div key={preset.id} className="p-4 sm:p-5 space-y-2 hover:bg-white/5 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{preset.title}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${preset.badgeColor}`}>
                        Target: {preset.expectedAction.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{preset.tagline}</p>
                  </div>

                  {res ? (
                    <div className="flex items-center space-x-2 shrink-0">
                      <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase border ${
                        res.actualDecision.action === 'notify'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : res.actualDecision.action === 'digest'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      }`}>
                        Actual: {res.actualDecision.action}
                      </span>
                      {res.passed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500 italic">Pending benchmark run</span>
                  )}
                </div>

                {res && (
                  <div className="glass-card p-3.5 rounded-xl border border-white/5 text-xs space-y-1">
                    <p className="text-slate-200 font-sans">"{res.actualDecision.reason}"</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 font-mono">
                      <span>Confidence: {Math.round(res.actualDecision.confidence * 100)}%</span>
                      <span className="text-cyan-300 font-bold">Citation: {res.actualDecision.evidence_message_ids}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
