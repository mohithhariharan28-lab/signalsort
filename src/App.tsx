import React, { useState } from 'react';
import { BackgroundAurora } from './components/BackgroundAurora';
import { Header } from './components/Header';
import { MetricsOverview } from './components/MetricsOverview';
import { EvaluatorTab } from './components/EvaluatorTab';
import { InboxSimTab } from './components/InboxSimTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { UserHistoryTab } from './components/UserHistoryTab';
import { BenchmarkTab } from './components/BenchmarkTab';
import { ApiJsonTab } from './components/ApiJsonTab';
import { IncomingMessagePayload, SignalSortDecision } from './types';
import { Zap, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'evaluator' | 'inbox' | 'analytics' | 'history' | 'benchmark' | 'api'>('evaluator');
  const [loading, setLoading] = useState(false);
  const [apiSource, setApiSource] = useState<string>('gemini_3.6_flash');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Evaluate incoming message via backend endpoint
  const handleEvaluateMessage = async (payload: IncomingMessagePayload): Promise<SignalSortDecision> => {
    try {
      setLoading(true);
      const res = await fetch('/api/evaluate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      if (data.source) {
        setApiSource(data.source);
      }

      return data as SignalSortDecision;
    } catch (err) {
      console.error('Error contacting SignalSort API:', err);
      // Fallback decision
      return {
        message_id: payload.message_id,
        action: 'mute',
        message_type: 'unknown',
        reason: 'Failed to contact SignalSort evaluation server.',
        confidence: 0.5,
        evidence_message_ids: 'none',
      };
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen relative font-sans selection:bg-cyan-500 selection:text-slate-950 ${theme}`}>
      {/* Background Aurora Canvas */}
      <BackgroundAurora theme={theme} />

      {/* Main Wrapper */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navigation Glass Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          apiSource={apiSource}
          theme={theme}
          setTheme={setTheme}
        />

        {/* Global Metrics Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 w-full">
          <MetricsOverview
            totalMessages={8}
            notifyCount={3}
            digestCount={2}
            mutedCount={3}
            scamCount={1}
            avgRiskScore={0.8}
            engagementScore={94}
            aiConfidencePct={98}
            activeFilter={activeTab}
            onFilterChange={(filter) => {
              if (filter === 'notify' || filter === 'mute' || filter === 'all') {
                setActiveTab('inbox');
              } else if (filter === 'confidence' || filter === 'risk') {
                setActiveTab('analytics');
              }
            }}
            theme={theme}
          />
        </div>

        {/* Main Content Viewport */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1">
          {activeTab === 'evaluator' && (
            <EvaluatorTab onEvaluate={handleEvaluateMessage} loading={loading} theme={theme} />
          )}

          {activeTab === 'inbox' && (
            <InboxSimTab onEvaluate={handleEvaluateMessage} theme={theme} />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab />
          )}

          {activeTab === 'history' && (
            <UserHistoryTab />
          )}

          {activeTab === 'benchmark' && (
            <BenchmarkTab onEvaluate={handleEvaluateMessage} theme={theme} />
          )}

          {activeTab === 'api' && (
            <ApiJsonTab onEvaluate={handleEvaluateMessage} theme={theme} />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-16 glass-panel border-t border-white/10 py-6 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-bold">SignalSort Engine v2.6 Enterprise</span>
              <span className="text-slate-500">• HackerRank Orchestrate Challenge</span>
            </div>

            <div className="flex items-center space-x-6 text-[11px] font-mono">
              <span className="flex items-center space-x-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Deterministic Safety active</span>
              </span>
              <span className="text-slate-300">Gemini 3.6 Flash</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
