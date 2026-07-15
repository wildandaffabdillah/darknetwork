import React from 'react';

function BankCard({ bank }) {
  const isOnline = bank.status === 'online' || bank.http_code === 200;
  const name = bank.name || 'Unknown Bank';
  const url = bank.url || bank.endpoint || '—';
  const httpCode = bank.http_code || bank.status_code || '—';
  const responseTime = bank.response_time_ms ?? bank.response_time ?? null;

  return (
    <div className={`glass rounded-xl p-5 transition-all duration-300 hover:border-white/[0.12] ${
      isOnline ? 'border-l-2 border-l-emerald-500' : 'border-l-2 border-l-red-500'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isOnline ? 'bg-emerald-500/10' : 'bg-red-500/10'
          }`}>
            <svg className={`w-5 h-5 ${isOnline ? 'text-emerald-400' : 'text-red-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-200">{name}</h3>
            <p className="text-xs text-gray-500 font-mono">{url}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
          isOnline
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
            : 'bg-red-500/10 text-red-400 border-red-500/25'
        }`}>
          {isOnline ? 'Online' : 'Offline'}
        </span>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/[0.02] rounded-lg p-3">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">HTTP Status</p>
          <p className={`text-lg font-mono font-bold ${
            httpCode === 200 ? 'text-emerald-400' : httpCode === '—' ? 'text-gray-500' : 'text-amber-400'
          }`}>{httpCode}</p>
        </div>
        <div className="bg-white/[0.02] rounded-lg p-3">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Response Time</p>
          {responseTime !== null ? (
            <div>
              <p className="text-lg font-mono font-bold text-cyan-400">{Math.round(responseTime)}<span className="text-xs text-gray-500 ml-0.5">ms</span></p>
              {/* Response time bar */}
              <div className="mt-1.5 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, (responseTime / 500) * 100)}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-lg font-mono text-gray-500">—</p>
          )}
        </div>
      </div>

      {/* Offline Error */}
      {!isOnline && bank.error && (
        <div className="mt-3 px-3 py-2 bg-red-500/5 rounded-lg border border-red-500/10">
          <p className="text-xs text-red-400">{bank.error}</p>
        </div>
      )}

      {/* Security label */}
      <div className="mt-4 flex items-center gap-1.5 text-[10px] text-gray-500">
        <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
        Protected via WireGuard + Rosenpass PQC
      </div>
    </div>
  );
}

export default function BankStatusPanel({ data }) {
  if (!data) {
    return (
      <div className="glass-card animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-blue-500/10">
            <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-200">Bank API Status</h2>
            <p className="text-xs text-gray-500">Monitoring connected bank services</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
          <svg className="w-5 h-5 animate-spin mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Connecting to bank services...
        </div>
      </div>
    );
  }

  const banks = Array.isArray(data) ? data : data.banks || [];

  return (
    <div className="glass-card animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/10">
            <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-200">Bank API Status</h2>
            <p className="text-xs text-gray-500">Connected bank services via encrypted tunnel</p>
          </div>
        </div>
        <div className="text-xs text-gray-500">
          {banks.filter(b => b.status === 'online' || b.http_code === 200).length}/{banks.length} Online
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banks.length > 0 ? (
          banks.map((bank, index) => (
            <BankCard key={bank.name || index} bank={bank} />
          ))
        ) : (
          <div className="col-span-2 text-center py-8 text-gray-500 text-sm">
            No bank services configured
          </div>
        )}
      </div>
    </div>
  );
}
