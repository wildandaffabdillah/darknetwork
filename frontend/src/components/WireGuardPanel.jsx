import React from 'react';

function truncateKey(key) {
  if (!key) return '—';
  if (key.length <= 20) return key;
  return `${key.substring(0, 8)}...${key.substring(key.length - 8)}`;
}

function formatBytes(bytes) {
  if (bytes == null || isNaN(bytes)) return '—';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

function timeAgo(timestamp) {
  if (!timestamp) return 'Never';
  const now = Date.now();
  const then = typeof timestamp === 'number' ? timestamp * 1000 : new Date(timestamp).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 0) return 'Just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function PeerCard({ peer, index }) {
  const isConnected = peer.status === 'connected' || peer.status === 'online';
  const peerName = peer.name || `Peer ${index + 1}`;

  return (
    <div className={`glass rounded-xl p-4 transition-all duration-300 hover:border-white/[0.12] ${
      isConnected ? 'border-l-2 border-l-emerald-500' : 'border-l-2 border-l-red-500'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
          }`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7m0 0a3 3 0 01-3 3m0 3h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008zm-3 6h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008z" />
            </svg>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-200">{peerName}</h4>
            <p className="text-xs text-gray-500">{peer.endpoint || 'No endpoint'}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
          isConnected
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
            : 'bg-red-500/10 text-red-400 border-red-500/25'
        }`}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="bg-white/[0.02] rounded-lg p-2.5">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Public Key</p>
          <p className="text-xs font-mono text-gray-400 truncate" title={peer.public_key}>{truncateKey(peer.public_key)}</p>
        </div>
        <div className="bg-white/[0.02] rounded-lg p-2.5">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Handshake</p>
          <p className="text-xs text-gray-400">{timeAgo(peer.latest_handshake)}</p>
        </div>
        <div className="bg-white/[0.02] rounded-lg p-2.5">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">RX Transfer</p>
          <p className="text-xs text-gray-400 font-mono">{formatBytes(peer.rx_bytes || peer.transfer_rx)}</p>
        </div>
        <div className="bg-white/[0.02] rounded-lg p-2.5">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">TX Transfer</p>
          <p className="text-xs text-gray-400 font-mono">{formatBytes(peer.tx_bytes || peer.transfer_tx)}</p>
        </div>
      </div>

      {!isConnected && peer.latest_handshake && (
        <div className="mt-3 px-3 py-2 bg-red-500/5 rounded-lg border border-red-500/10">
          <p className="text-xs text-red-400">Last seen: {timeAgo(peer.latest_handshake)}</p>
        </div>
      )}
    </div>
  );
}

export default function WireGuardPanel({ data }) {
  if (!data) {
    return (
      <div className="glass-card animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-emerald-500/10">
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h2 className="text-sm font-semibold text-gray-200">WireGuard VPN</h2>
        </div>
        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
          <svg className="w-5 h-5 animate-spin mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Connecting to WireGuard...
        </div>
      </div>
    );
  }

  const ifaceName = typeof data.interface === 'string' ? data.interface : 'wg0';
  const listenPort = data.listening_port || '51820';
  const publicKey = data.public_key || '';
  const peers = data.peers || [];

  return (
    <div className="glass-card animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10">
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-200">WireGuard VPN</h2>
            <p className="text-xs text-gray-500">Tunnel interface & peer status</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          Active
        </span>
      </div>

      {/* Interface Info */}
      <div className="bg-white/[0.02] rounded-xl p-4 mb-4 border border-white/[0.04]">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Interface</p>
            <p className="text-sm font-mono font-semibold text-cyan-400">{ifaceName}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Listen Port</p>
            <p className="text-sm font-mono text-gray-300">{listenPort}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Public Key</p>
            <p className="text-sm font-mono text-gray-400 truncate" title={publicKey}>{truncateKey(publicKey)}</p>
          </div>
        </div>
      </div>

      {/* Peers */}
      <div className="space-y-3">
        {peers.length > 0 ? (
          peers.map((peer, index) => (
            <PeerCard key={peer.public_key || index} peer={peer} index={index} />
          ))
        ) : (
          <div className="text-center py-6 text-gray-500 text-sm">
            No peers configured
          </div>
        )}
      </div>
    </div>
  );
}
