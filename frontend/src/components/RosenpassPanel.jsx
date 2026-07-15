import React from 'react';

function StatusBadge({ active, labelOn = 'Active', labelOff = 'Inactive' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
      active
        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
        : 'bg-red-500/10 text-red-400 border-red-500/25'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400 status-dot-online' : 'bg-red-400'}`} />
      {active ? labelOn : labelOff}
    </span>
  );
}

function InfoRow({ label, value, active }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
      <span className="text-sm text-gray-400">{label}</span>
      <div className="flex items-center gap-2">
        {typeof active === 'boolean' && (
          <span className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-400' : 'bg-red-400'}`} />
        )}
        <span className={`text-sm font-medium ${
          active === true ? 'text-emerald-400' : active === false ? 'text-red-400' : 'text-gray-300'
        }`}>
          {value}
        </span>
      </div>
    </div>
  );
}

export default function RosenpassPanel({ data }) {
  if (!data) {
    return (
      <div className="glass-card animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-purple-500/10">
            <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
            </svg>
          </div>
          <h2 className="text-sm font-semibold text-gray-200">Rosenpass PQC</h2>
        </div>
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
          <svg className="w-5 h-5 animate-spin mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Checking Rosenpass status...
        </div>
      </div>
    );
  }

  const isRunning = data.rosenpass_process === 'running' || data.process_running || data.status === 'running' || data.active === true;
  const udpActive = data.port_active === true || data.udp_port_active;
  const exchange = data.last_exchange || data.key_exchange || 'unknown';
  const peers = data.peers || data.connected_peers || [];

  return (
    <div className="glass-card animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-500/10">
            <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-200">Rosenpass PQC</h2>
            <p className="text-xs text-gray-500">Post-Quantum Cryptography Layer</p>
          </div>
        </div>
        <StatusBadge active={isRunning} labelOn="Running" labelOff="Stopped" />
      </div>

      {/* Main Status Grid */}
      <div className="bg-white/[0.02] rounded-xl border border-white/[0.04] divide-y divide-white/[0.04]">
        <div className="px-4">
          <InfoRow label="Process Status" value={isRunning ? 'Running' : 'Stopped'} active={isRunning} />
        </div>
        <div className="px-4">
          <InfoRow label="UDP Port 9998" value={udpActive ? 'Active' : 'Inactive'} active={udpActive} />
        </div>
        <div className="px-4">
          <InfoRow label="Key Exchange" value={exchange === 'detected' ? 'Detected' : 'Unknown'} active={exchange === 'detected'} />
        </div>
        <div className="px-4">
          <InfoRow label="Algorithm" value="Classic McEliece" />
        </div>
      </div>

      {/* Connected Peers */}
      {peers.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Connected Peers</p>
          <div className="space-y-2">
            {peers.map((peer, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs text-gray-400 font-mono">{typeof peer === 'string' ? peer : peer.name || peer.endpoint || `Peer ${i + 1}`}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Note */}
      <div className="mt-4 px-3 py-2.5 bg-purple-500/5 rounded-lg border border-purple-500/10">
        <p className="text-[11px] text-purple-400/80 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          Quantum-resistant key exchange via Rosenpass protocol
        </p>
      </div>
    </div>
  );
}
