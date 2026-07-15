import React from 'react';

const resultBadgeConfig = {
  PASS: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/25',
    label: 'PASS',
  },
  BLOCKED: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/25',
    label: 'BLOCKED',
  },
  FAILED: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/25',
    label: 'FAILED',
  },
  ACTIVE: {
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    border: 'border-cyan-500/25',
    label: 'ACTIVE',
  },
  ERROR: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/25',
    label: 'ERROR',
  },
};

function getResultConfig(result) {
  const upper = (result || '').toUpperCase();
  return resultBadgeConfig[upper] || resultBadgeConfig.ERROR;
}

function SecurityTestCard({ test }) {
  const config = getResultConfig(test.result);
  const name = test.name || test.test_name || 'Unknown Test';
  const tool = test.tool || test.tool_used || '—';
  const desc = test.description || test.details || '';
  const timestamp = test.timestamp || test.tested_at || '';

  return (
    <div className="glass rounded-xl p-4 transition-all duration-300 hover:border-white/[0.12] card-hover-glow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-white/[0.04]">
            <svg className={`w-4 h-4 ${config.text}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-200">{name}</h4>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">{tool}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${config.bg} ${config.text} ${config.border}`}>
          {config.label}
        </span>
      </div>

      {desc && (
        <p className="text-xs text-gray-400 leading-relaxed mb-2">{desc}</p>
      )}

      {timestamp && (
        <p className="text-[10px] text-gray-600 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {timestamp}
        </p>
      )}
    </div>
  );
}

export default function SecurityPanel({ data }) {
  if (!data) {
    return (
      <div className="glass-card animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-amber-500/10">
            <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h2 className="text-sm font-semibold text-gray-200">Security Tests</h2>
        </div>
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
          <svg className="w-5 h-5 animate-spin mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Loading security test results...
        </div>
      </div>
    );
  }

  const tests = Array.isArray(data) ? data : data.tests || data.results || [];

  return (
    <div className="glass-card animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500/10">
            <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-200">Security Tests</h2>
            <p className="text-xs text-gray-500">Penetration testing & vulnerability assessment</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="w-2 h-2 rounded-full bg-emerald-400" /> {tests.filter(t => (t.result || '').toUpperCase() === 'PASS' || (t.result || '').toUpperCase() === 'BLOCKED').length} Passed
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {tests.length > 0 ? (
          tests.map((test, index) => (
            <SecurityTestCard key={test.name || index} test={test} />
          ))
        ) : (
          <div className="col-span-2 text-center py-8 text-gray-500 text-sm">
            No security test results available
          </div>
        )}
      </div>

      {/* Footer note */}
      <div className="mt-4 px-3 py-2 bg-white/[0.02] rounded-lg border border-white/[0.04]">
        <p className="text-[11px] text-gray-500 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 flex-shrink-0 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
          Results from verified security testing — "FAILED" means the attack was blocked (positive result)
        </p>
      </div>
    </div>
  );
}
