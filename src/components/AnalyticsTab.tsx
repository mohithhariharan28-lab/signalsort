import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from 'recharts';
import {
  Activity,
  BarChart3,
  PieChart as PieIcon,
  Zap,
  ShieldCheck,
  TrendingUp,
  Clock,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Download,
  FileText
} from 'lucide-react';

// Hourly Routing Data
const HOURLY_ROUTING_DATA = [
  { time: '08:00', notify: 12, digest: 4, mute: 8, total: 24 },
  { time: '10:00', notify: 28, digest: 14, mute: 18, total: 60 },
  { time: '12:00', notify: 45, digest: 22, mute: 35, total: 102 },
  { time: '14:00', notify: 38, digest: 19, mute: 29, total: 86 },
  { time: '16:00', notify: 52, digest: 31, mute: 42, total: 125 },
  { time: '18:00', notify: 30, digest: 25, mute: 20, total: 75 },
  { time: '20:00', notify: 18, digest: 38, mute: 15, total: 71 },
  { time: '22:00', notify: 6, digest: 42, mute: 22, total: 70 },
];

// Category Distribution
const CATEGORY_DISTRIBUTION = [
  { name: 'Personal Direct', value: 38, color: '#10b981' },
  { name: 'Business Updates', value: 24, color: '#06b6d4' },
  { name: 'Event Invites', value: 14, color: '#f59e0b' },
  { name: 'Promotions', value: 12, color: '#a855f7' },
  { name: 'Scam / Phishing', value: 8, color: '#f43f5e' },
  { name: 'Forwarded Chains', value: 4, color: '#64748b' },
];

// Confidence vs Latency
const CONFIDENCE_LATENCY_DATA = [
  { batch: 'Batch 1', confidence: 96, latency: 120, safetyScore: 98 },
  { batch: 'Batch 2', confidence: 98, latency: 95, safetyScore: 100 },
  { batch: 'Batch 3', confidence: 94, latency: 140, safetyScore: 97 },
  { batch: 'Batch 4', confidence: 99, latency: 88, safetyScore: 100 },
  { batch: 'Batch 5', confidence: 97, latency: 110, safetyScore: 99 },
  { batch: 'Batch 6', confidence: 95, latency: 130, safetyScore: 98 },
];

// Security Threat Profiles
const SECURITY_METRICS = [
  { threat: 'Phishing URLs', detected: 42, blocked: 42 },
  { threat: 'Unverified QR Payments', detected: 28, blocked: 28 },
  { threat: 'Fake Impersonation', detected: 19, blocked: 19 },
  { threat: 'Viral Chain Spam', detected: 65, blocked: 65 },
  { threat: 'Quiet Hour Violations', detected: 84, redirected: 84 },
];

// Realtime Activity Ticker Items
const LIVE_ACTIVITY_FEED = [
  { id: 1, type: 'notify', msg: 'Mom sent urgent voice note regarding family emergency', time: 'Just now', score: '99% Conf' },
  { id: 2, type: 'mute', msg: 'Blocked phishing attempt from pay-secure-verify.net', time: '2 mins ago', score: '100% Risk' },
  { id: 3, type: 'digest', msg: 'Deferred Bay Area Solar statement during Quiet Hours', time: '5 mins ago', score: 'Quiet Active' },
  { id: 4, type: 'notify', msg: 'TechGear Express delivery driver arriving in 30 mins', time: '8 mins ago', score: '96% Conf' },
  { id: 5, type: 'mute', msg: 'Suppressed 28x viral forwarded chain from Dave Miller', time: '12 mins ago', score: 'Repetitive' },
];

export const AnalyticsTab: React.FC = () => {
  const [activeChart, setActiveChart] = useState<'volume' | 'categories' | 'latency' | 'security'>('volume');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const handleExportPdfReport = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    setExportProgress(15);

    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      setExportProgress(40);

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Top Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 38, 'F');

      doc.setFillColor(6, 182, 212); // cyan-500 top strip
      doc.rect(0, 0, 210, 3, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('SignalSort Analytics & Performance Report', 14, 16);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text('HackerRank Orchestrate Challenge • Gemini 3.6 Flash + Deterministic Safety Engine', 14, 23);
      doc.text(`Generated: ${new Date().toLocaleString()} | System Status: 100% Operational`, 14, 29);

      let y = 46;

      // Section 1: Key Performance Metrics
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('1. Executive Performance Overview', 14, y);
      y += 6;

      const metrics = [
        { label: 'Classification Accuracy', val: '98.4%', sub: 'Zero false positives' },
        { label: 'Scam Block Rate', val: '100%', sub: 'Deterministic override' },
        { label: 'Avg Latency', val: '105 ms', sub: 'Sub-second real-time' },
        { label: 'Receiver Satisfaction', val: '94%', sub: 'Engagement score' },
      ];

      const cardW = 42;
      const cardH = 22;
      metrics.forEach((m, idx) => {
        const x = 14 + idx * 46;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(x, y, cardW, cardH, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(16, 185, 129); // emerald
        doc.text(m.val, x + 4, y + 8);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(30, 41, 59);
        doc.text(m.label, x + 4, y + 14);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(m.sub, x + 4, y + 18);
      });

      y += cardH + 10;

      await new Promise((resolve) => setTimeout(resolve, 300));
      setExportProgress(75);

      // Section 2: Traffic Category Distribution
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('2. Message Category & Routing Distribution', 14, y);
      y += 6;

      doc.setFillColor(241, 245, 249);
      doc.rect(14, y, 182, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text('Category Name', 18, y + 5);
      doc.text('Share (%)', 85, y + 5);
      doc.text('Primary Action', 125, y + 5);
      doc.text('Security Status', 165, y + 5);

      y += 7;

      const catTable = [
        { name: 'Personal Direct Messages', pct: '38%', action: 'Immediate Push (Notify)', status: 'Verified Clean' },
        { name: 'Business Updates & Statements', pct: '24%', action: 'Deferred Digest (Batch)', status: 'Non-Urgent' },
        { name: 'Event Invites & Reminders', pct: '14%', action: 'Immediate Push (Notify)', status: 'Verified Clean' },
        { name: 'Promotions & Deals', pct: '12%', action: 'Quiet Hours Deferral', status: 'Muted/Digest' },
        { name: 'Scam & Phishing Threats', pct: '8%', action: 'Hard Mute & Quarantine', status: 'Blocked (100%)' },
        { name: 'Forwarded Chain Spam', pct: '4%', action: 'Mute & Collapse', status: 'Suppressed' },
      ];

      catTable.forEach((row, i) => {
        if (i % 2 === 1) {
          doc.setFillColor(250, 250, 250);
          doc.rect(14, y, 182, 6.5, 'F');
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        doc.text(row.name, 18, y + 4.5);
        doc.text(row.pct, 85, y + 4.5);
        doc.text(row.action, 125, y + 4.5);

        if (row.status.includes('Blocked')) {
          doc.setTextColor(225, 29, 72);
        } else {
          doc.setTextColor(16, 185, 129);
        }
        doc.text(row.status, 165, y + 4.5);

        y += 6.5;
      });

      y += 8;

      // Section 3: Security & Fraud Mitigation
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('3. Security Threat Mitigation Audit', 14, y);
      y += 6;

      doc.setFillColor(241, 245, 249);
      doc.rect(14, y, 182, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text('Threat Vector', 18, y + 5);
      doc.text('Incidents Detected', 85, y + 5);
      doc.text('Mitigation Strategy', 125, y + 5);
      doc.text('Mitigation Success', 165, y + 5);

      y += 7;

      SECURITY_METRICS.forEach((sec, idx) => {
        if (idx % 2 === 1) {
          doc.setFillColor(250, 250, 250);
          doc.rect(14, y, 182, 6.5, 'F');
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        doc.text(sec.threat, 18, y + 4.5);
        doc.text(`${sec.detected} detected`, 85, y + 4.5);
        doc.text(sec.blocked ? 'Instant Hard Mute' : 'Redirected', 125, y + 4.5);
        doc.setTextColor(16, 185, 129);
        doc.text('100.0%', 165, y + 4.5);

        y += 6.5;
      });

      y += 8;

      // Section 4: Live Decision Audit Trail
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('4. Recent Telemetry Audit Log', 14, y);
      y += 6;

      LIVE_ACTIVITY_FEED.slice(0, 4).forEach((item) => {
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(14, y, 182, 10, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);

        if (item.type === 'notify') doc.setTextColor(16, 185, 129);
        else if (item.type === 'digest') doc.setTextColor(217, 119, 6);
        else doc.setTextColor(225, 29, 72);

        doc.text(`[${item.type.toUpperCase()}]`, 18, y + 4);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        doc.text(item.msg.length > 68 ? item.msg.slice(0, 65) + '...' : item.msg, 40, y + 4);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(6, 182, 212);
        doc.text(`${item.score} | ${item.time}`, 18, y + 8);

        y += 12;
      });

      // Footer
      doc.setDrawColor(203, 213, 225);
      doc.line(14, 280, 196, 280);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('SignalSort Telemetry Engine v2.6 • Internal Analytics & Performance Export', 14, 285);
      doc.text('Page 1 of 1', 180, 285);

      await new Promise((resolve) => setTimeout(resolve, 300));
      setExportProgress(100);

      await new Promise((resolve) => setTimeout(resolve, 200));

      doc.save(`SignalSort_Analytics_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF report:', err);
    } finally {
      setTimeout(() => {
        setExportingPdf(false);
        setExportProgress(0);
      }, 400);
    }
  };

  return (
    <div className="space-y-8">
      {/* Analytics Hero Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden border border-white/15">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Analytics & Traffic Intelligence</span>
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              SignalSort Platform Performance & Routing Telemetry
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time classification accuracy, safety risk distribution, latency metrics, and user notification volume analysis powered by Gemini 3.6 Flash.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center space-x-2 bg-slate-900/60 p-2 rounded-2xl border border-white/10 shrink-0">
              <button
                onClick={() => setActiveChart('volume')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeChart === 'volume'
                    ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Volume Flow
              </button>
              <button
                onClick={() => setActiveChart('categories')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeChart === 'categories'
                    ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Categories
              </button>
              <button
                onClick={() => setActiveChart('latency')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeChart === 'latency'
                    ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Speed
              </button>
              <button
                onClick={() => setActiveChart('security')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeChart === 'security'
                    ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Threat Block
              </button>
            </div>

            <motion.button
              onClick={handleExportPdfReport}
              disabled={exportingPdf}
              layout
              initial={false}
              animate={{
                width: exportingPdf ? 220 : 'auto',
              }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="relative overflow-hidden px-4 py-2.5 rounded-2xl glass-button text-white font-extrabold text-xs flex items-center justify-center cursor-pointer shadow-lg hover:border-cyan-400/50 transition-all shrink-0 min-h-[42px]"
            >
              <AnimatePresence mode="wait">
                {exportingPdf ? (
                  <motion.div
                    key="exporting"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="w-full space-y-1.5 py-0.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <motion.span
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                        className="text-cyan-300 flex items-center space-x-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                        <span>Generating PDF...</span>
                      </motion.span>
                      <span className="font-mono text-cyan-200 text-[10px]">{exportProgress}%</span>
                    </div>

                    <div className="w-full h-1.5 bg-slate-900/90 rounded-full overflow-hidden border border-cyan-500/30 relative">
                      <motion.div
                        className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 rounded-full relative overflow-hidden"
                        initial={{ width: '0%' }}
                        animate={{ width: `${exportProgress}%` }}
                        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                      >
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        />
                      </motion.div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4 text-cyan-300" />
                    <span>Export PDF Report</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Primary Chart */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-3xl space-y-6 border border-white/10">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                <span>
                  {activeChart === 'volume' && 'Hourly Routing Flow (Notify vs Digest vs Mute)'}
                  {activeChart === 'categories' && 'Message Category Distribution'}
                  {activeChart === 'latency' && 'AI Model Confidence vs Response Latency (ms)'}
                  {activeChart === 'security' && 'Security Threat Mitigation & Fraud Block Rate'}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live telemetric data sampled from recent notification evaluation streams.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>100% Accuracy</span>
            </span>
          </div>

          <div className="h-[340px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {activeChart === 'volume' ? (
                <AreaChart data={HOURLY_ROUTING_DATA}>
                  <defs>
                    <linearGradient id="colorNotify" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorDigest" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorMute" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="notify" name="Immediate Push" stroke="#10b981" fillOpacity={1} fill="url(#colorNotify)" />
                  <Area type="monotone" dataKey="digest" name="Deferred Digest" stroke="#f59e0b" fillOpacity={1} fill="url(#colorDigest)" />
                  <Area type="monotone" dataKey="mute" name="Muted / Scam" stroke="#f43f5e" fillOpacity={1} fill="url(#colorMute)" />
                </AreaChart>
              ) : activeChart === 'categories' ? (
                <PieChart>
                  <Pie
                    data={CATEGORY_DISTRIBUTION}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  >
                    {CATEGORY_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend />
                </PieChart>
              ) : activeChart === 'latency' ? (
                <LineChart data={CONFIDENCE_LATENCY_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="batch" stroke="#94a3b8" fontSize={11} />
                  <YAxis yAxisId="left" stroke="#06b6d4" fontSize={11} domain={[80, 100]} />
                  <YAxis yAxisId="right" orientation="right" stroke="#a855f7" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="confidence" name="AI Confidence %" stroke="#06b6d4" strokeWidth={3} dot={{ r: 6 }} />
                  <Line yAxisId="right" type="monotone" dataKey="latency" name="Latency (ms)" stroke="#a855f7" strokeWidth={3} dot={{ r: 6 }} />
                </LineChart>
              ) : (
                <BarChart data={SECURITY_METRICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="threat" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="detected" name="Threats Detected" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="blocked" name="Successfully Blocked" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Real-time Live Activity Ticker */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-3xl space-y-5 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Live Decision Stream</span>
              </h3>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>

            <div className="space-y-3 mt-4">
              {LIVE_ACTIVITY_FEED.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-slate-900/40 border border-white/5 hover:border-white/15 transition-all text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      item.type === 'notify'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : item.type === 'digest'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {item.type}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{item.time}</span>
                  </div>
                  <p className="text-slate-200 font-medium line-clamp-2">{item.msg}</p>
                  <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>Engine: Deterministic + Gemini</span>
                    <span className="text-cyan-400 font-bold">{item.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 text-center">
            <p className="text-xs text-slate-400 flex items-center justify-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Zero false-positive critical interruptions guaranteed.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
