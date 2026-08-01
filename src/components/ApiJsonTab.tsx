import React, { useState, useEffect } from 'react';
import { PRESET_SCENARIOS } from '../data/presets';
import { IncomingMessagePayload, SignalSortDecision } from '../types';
import { Terminal, Copy, Check, Play, Code2 } from 'lucide-react';

interface ApiJsonTabProps {
  onEvaluate: (payload: IncomingMessagePayload) => Promise<SignalSortDecision>;
  theme?: 'dark' | 'light';
}

export const ApiJsonTab: React.FC<ApiJsonTabProps> = ({ onEvaluate, theme = 'dark' }) => {
  const [jsonInput, setJsonInput] = useState<string>(
    JSON.stringify(PRESET_SCENARIOS[0].payload, null, 2)
  );
  const [jsonOutput, setJsonOutput] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [copiedInput, setCopiedInput] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);

  useEffect(() => {
    handleTestJson();
  }, []);

  const handleTestJson = async () => {
    try {
      setLoading(true);
      const parsedPayload: IncomingMessagePayload = JSON.parse(jsonInput);
      const decision = await onEvaluate(parsedPayload);

      const strictOutput = {
        message_id: decision.message_id,
        action: decision.action,
        message_type: decision.message_type,
        reason: decision.reason,
        confidence: decision.confidence,
        evidence_message_ids: decision.evidence_message_ids,
      };

      setJsonOutput(JSON.stringify(strictOutput, null, 2));
    } catch (err: any) {
      setJsonOutput(JSON.stringify({ error: 'Invalid JSON payload structure', details: err.message }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, setCopiedFn: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopiedFn(true);
    setTimeout(() => setCopiedFn(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">SignalSort API JSON Studio</h2>
            <p className="text-xs text-slate-300 mt-1">
              Test exact JSON API contract requests and inspect real-time outputs with latency metrics.
            </p>
          </div>
        </div>

        <button
          onClick={handleTestJson}
          disabled={loading}
          className="px-6 py-3 rounded-2xl glass-button text-white font-extrabold text-xs flex items-center space-x-2 cursor-pointer disabled:opacity-50 shrink-0 shadow-lg"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>{loading ? 'Evaluating API...' : 'Execute JSON Request'}</span>
        </button>
      </div>

      {/* Grid: Request Editor / Response Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* JSON Request Input */}
        <div className="glass-panel p-5 rounded-3xl space-y-3 border border-white/10">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">POST /api/evaluate-message</span>
            </div>
            <button
              onClick={() => copyToClipboard(jsonInput, setCopiedInput)}
              className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {copiedInput ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedInput ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <textarea
            rows={18}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full bg-slate-950/80 border border-white/10 rounded-2xl p-4 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-400 transition-colors leading-relaxed shadow-inner"
          />
        </div>

        {/* JSON Output Display */}
        <div className="glass-panel p-5 rounded-3xl space-y-3 border border-white/10">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">JSON Response (200 OK)</span>
            </div>
            {jsonOutput && (
              <button
                onClick={() => copyToClipboard(jsonOutput, setCopiedOutput)}
                className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {copiedOutput ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedOutput ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </div>

          {jsonOutput ? (
            <textarea
              readOnly
              rows={18}
              value={jsonOutput}
              className="w-full bg-slate-950/80 border border-white/10 rounded-2xl p-4 text-xs font-mono text-emerald-300 focus:outline-none leading-relaxed shadow-inner"
            />
          ) : (
            <div className="h-[380px] bg-slate-950/40 border border-white/10 rounded-2xl flex items-center justify-center p-6 text-center text-slate-400 text-xs font-mono">
              Click "Execute JSON Request" to execute endpoint and view raw output.
            </div>
          )}
        </div>
      </div>

      {/* cURL Example */}
      <div className="glass-panel p-5 rounded-3xl space-y-2 border border-white/10">
        <p className="text-white font-mono font-bold text-xs uppercase tracking-wider">Integration cURL Command</p>
        <div className="p-4 bg-slate-950/90 border border-white/10 rounded-2xl font-mono text-xs text-cyan-300 overflow-x-auto">
          curl -X POST http://localhost:3000/api/evaluate-message \<br />
          &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
          &nbsp;&nbsp;-d '{`{"message_id":"msg_1001","text":"...","sender":{...}}`}'
        </div>
      </div>
    </div>
  );
};
