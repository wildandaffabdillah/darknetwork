import React, { useMemo } from 'react';

const NODES = [
  {
    id: 'lti',
    label: 'LTI Server',
    vpnIp: '10.10.10.1',
    physIp: '192.168.136.10',
    os: 'Ubuntu Server',
    x: 350,
    y: 60,
    color: '#00d4ff',
    role: 'Hub',
  },
  {
    id: 'bankA',
    label: 'Bank A',
    vpnIp: '10.10.10.2',
    physIp: '192.168.136.20',
    os: 'Ubuntu V2',
    x: 130,
    y: 260,
    color: '#10b981',
    role: 'Client',
  },
  {
    id: 'bankB',
    label: 'Bank B',
    vpnIp: '10.10.10.3',
    physIp: '192.168.136.30',
    os: 'Kali Linux',
    x: 570,
    y: 260,
    color: '#a855f7',
    role: 'Client',
  },
];

const CONNECTIONS = [
  { from: 'lti', to: 'bankA', label: 'WireGuard + Rosenpass PQC' },
  { from: 'lti', to: 'bankB', label: 'WireGuard + Rosenpass PQC' },
];

function getNodeById(id) {
  return NODES.find((n) => n.id === id);
}

function isNodeOnline(nodeId, wireGuardData, banksData) {
  if (nodeId === 'lti') return true;
  if (!wireGuardData || !wireGuardData.peers) return null;
  const peer = wireGuardData.peers.find(
    (p) => p.name?.toLowerCase().includes(nodeId === 'bankA' ? 'bank a' : 'bank b') ||
           p.name?.toLowerCase().includes(nodeId === 'bankA' ? 'banka' : 'bankb') ||
           p.endpoint?.includes(nodeId === 'bankA' ? '192.168.136.20' : '192.168.136.30')
  );
  if (peer) return peer.status === 'connected' || peer.status === 'online';
  if (banksData) {
    const banks = Array.isArray(banksData) ? banksData : banksData.banks || [];
    const bank = banks.find(
      (b) => b.name?.toLowerCase().includes(nodeId === 'bankA' ? 'bank a' : 'bank b') ||
             b.name?.toLowerCase().includes(nodeId === 'bankA' ? 'banka' : 'bankb')
    );
    if (bank) return bank.status === 'online' || bank.http_code === 200;
  }
  return null;
}

function ConnectionLine({ from, to, online, label }) {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const lineColor = online === true ? '#10b981' : online === false ? '#ef4444' : '#64748b';
  const glowColor = online === true ? '#10b98144' : online === false ? '#ef444444' : 'transparent';

  return (
    <g>
      {/* Glow line */}
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={glowColor}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Main line */}
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={lineColor}
        strokeWidth="2"
        strokeDasharray="6 4"
        className="animated-dash"
        strokeLinecap="round"
      />
      {/* Label background */}
      <rect
        x={midX - 70}
        y={midY - 10}
        width="140"
        height="20"
        rx="6"
        fill="#0a0a0f"
        fillOpacity="0.85"
        stroke={lineColor}
        strokeWidth="0.5"
        strokeOpacity="0.5"
      />
      {/* Label text */}
      <text
        x={midX}
        y={midY + 4}
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="8"
        fontFamily="Inter, sans-serif"
        fontWeight="500"
      >
        {label}
      </text>
    </g>
  );
}

function NetworkNode({ node, online }) {
  const statusColor = online === true ? '#10b981' : online === false ? '#ef4444' : '#64748b';

  return (
    <g className="transition-smooth">
      {/* Outer glow ring */}
      <circle cx={node.x} cy={node.y} r="44" fill="none" stroke={node.color} strokeWidth="1" strokeOpacity="0.15" />
      <circle cx={node.x} cy={node.y} r="50" fill="none" stroke={node.color} strokeWidth="0.5" strokeOpacity="0.08" />

      {/* Main node background */}
      <circle cx={node.x} cy={node.y} r="38" fill="#0f172a" fillOpacity="0.9" stroke={node.color} strokeWidth="1.5" strokeOpacity="0.4" />
      
      {/* Inner gradient */}
      <circle cx={node.x} cy={node.y} r="36" fill={node.color} fillOpacity="0.06" />

      {/* Status indicator */}
      <circle cx={node.x + 28} cy={node.y - 28} r="6" fill="#0a0a0f" />
      <circle cx={node.x + 28} cy={node.y - 28} r="4" fill={statusColor}>
        {online === true && (
          <animate attributeName="r" values="3;4.5;3" dur="2s" repeatCount="indefinite" />
        )}
      </circle>

      {/* Node icon (server) */}
      <text x={node.x} y={node.y + 2} textAnchor="middle" fill={node.color} fontSize="18" fontFamily="Inter">
        {node.id === 'lti' ? '⬡' : '◈'}
      </text>

      {/* Node label */}
      <text x={node.x} y={node.y + 58} textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600" fontFamily="Inter, sans-serif">
        {node.label}
      </text>

      {/* Role badge */}
      <rect x={node.x - 18} y={node.y + 63} width="36" height="16" rx="4" fill={node.color} fillOpacity="0.12" stroke={node.color} strokeWidth="0.5" strokeOpacity="0.3" />
      <text x={node.x} y={node.y + 74} textAnchor="middle" fill={node.color} fontSize="8" fontWeight="500" fontFamily="Inter, sans-serif">
        {node.role}
      </text>

      {/* IP Info */}
      <text x={node.x} y={node.y + 90} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
        VPN: {node.vpnIp}
      </text>
      <text x={node.x} y={node.y + 102} textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="JetBrains Mono, monospace">
        LAN: {node.physIp}
      </text>
      <text x={node.x} y={node.y + 114} textAnchor="middle" fill="#475569" fontSize="8" fontFamily="Inter, sans-serif">
        {node.os}
      </text>
    </g>
  );
}

export default function NetworkTopology({ wireGuardData, banksData }) {
  const nodeStatuses = useMemo(() => {
    const statuses = {};
    NODES.forEach((node) => {
      statuses[node.id] = isNodeOnline(node.id, wireGuardData, banksData);
    });
    return statuses;
  }, [wireGuardData, banksData]);

  const connectionStatuses = useMemo(() => {
    return CONNECTIONS.map((conn) => {
      const fromOnline = nodeStatuses[conn.from];
      const toOnline = nodeStatuses[conn.to];
      if (fromOnline === null || toOnline === null) return null;
      return fromOnline && toOnline;
    });
  }, [nodeStatuses]);

  return (
    <div className="glass-card animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10">
            <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-200">Network Topology</h2>
            <p className="text-xs text-gray-500">Dark Mesh VPN — Physical & Encrypted Overlay</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-emerald-400 rounded-full" /> Connected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-red-400 rounded-full" /> Disconnected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-gray-500 rounded-full" /> Unknown
          </span>
        </div>
      </div>

      <div className="relative bg-cyber-deeper/50 rounded-xl border border-white/[0.04] overflow-hidden">
        {/* Grid overlay */}
        <div className="absolute inset-0 grid-bg opacity-50" />
        
        <svg viewBox="0 0 700 400" className="w-full h-auto relative z-10" style={{ minHeight: '320px' }}>
          {/* Connections */}
          {CONNECTIONS.map((conn, i) => {
            const fromNode = getNodeById(conn.from);
            const toNode = getNodeById(conn.to);
            return (
              <ConnectionLine
                key={`${conn.from}-${conn.to}`}
                from={fromNode}
                to={toNode}
                online={connectionStatuses[i]}
                label={conn.label}
              />
            );
          })}

          {/* Nodes */}
          {NODES.map((node) => (
            <NetworkNode
              key={node.id}
              node={node}
              online={nodeStatuses[node.id]}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
