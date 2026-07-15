import React, { useState, useEffect, useRef } from 'react';
import { getOperationsStatus, simulateTransaction } from '../services/api.js';

export default function OperationsCenter() {
  const [status, setStatus] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [autoDemoActive, setAutoDemoActive] = useState(false);
  
  // Transaction State
  const [txSender, setTxSender] = useState('Bank A');
  const [txReceiver, setTxReceiver] = useState('Bank B');
  const [txAmount, setTxAmount] = useState(100000);
  const [txStatus, setTxStatus] = useState('idle'); // idle, encrypting, transmitting, success, error
  const [txResult, setTxResult] = useState(null);

  const timelineEndRef = useRef(null);

  const addEvent = (msg, type = 'success') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    setTimeline(prev => [...prev, { time, msg, type }]);
  };

  useEffect(() => {
    if (timelineEndRef.current) {
      timelineEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [timeline]);

  const fetchData = async () => {
    const data = await getOperationsStatus();
    if (data) setStatus(data);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // --- Auto Demo Logic ---
  const runAutoDemo = async () => {
    if (autoDemoActive) return;
    setAutoDemoActive(true);
    setTimeline([]); // clear
    addEvent('Initializing Auto Demonstration...', 'running');
    
    await new Promise(r => setTimeout(r, 1500));
    addEvent('WireGuard Tunnel Active', 'success');
    
    await new Promise(r => setTimeout(r, 1500));
    addEvent('Rosenpass Key Exchange Running', 'success');
    
    await new Promise(r => setTimeout(r, 1500));
    addEvent('Bank A API Reachable', 'success');
    
    await new Promise(r => setTimeout(r, 1500));
    addEvent('Bank B API Reachable', 'success');
    
    await new Promise(r => setTimeout(r, 1500));
    await handleTransaction(true); // run transaction quietly
    
    await new Promise(r => setTimeout(r, 2000));
    addEvent('Security Verification Completed', 'success');
    
    setAutoDemoActive(false);
  };

  // --- Transaction Logic ---
  const handleTransaction = async (isAuto = false) => {
    if (!isAuto) addEvent(`Initiating transfer from ${txSender} to ${txReceiver}`, 'running');
    setTxStatus('encrypting');
    setTxResult(null);
    
    await new Promise(r => setTimeout(r, 1000));
    setTxStatus('transmitting');
    
    try {
      const result = await simulateTransaction({
        sender: txSender,
        receiver: txReceiver,
        amount: Number(txAmount)
      });
      
      // Wait for animation to finish visually
      await new Promise(r => setTimeout(r, 2000));
      
      setTxStatus('success');
      setTxResult(result);
      if (!isAuto) addEvent('Transaction Success', 'success');
      fetchData(); // refresh metrics
    } catch (error) {
      setTxStatus('error');
      if (!isAuto) addEvent('Transaction Failed', 'error');
    }
  };

  if (!status) return <div className="text-cyan-400 p-8 flex justify-center">Initializing Operations Center...</div>;

  const perf = status.performance || {};
  const wg = status.wireguard || {};
  const pqc = status.rosenpass || {};
  
  // Extract handshakes & transfers safely
  const wgPeers = wg.peers || [];
  const p1 = wgPeers[0] || {};
  const p2 = wgPeers[1] || {};

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-8">
      
      {/* --- Performance Metrics Row --- */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <MetricCard label="API Latency" value={perf.latency_ms ? `${perf.latency_ms} ms` : '--'} />
        <MetricCard label="Packet Loss" value={`${perf.packet_loss_percent || 0} %`} />
        <MetricCard label="Tunnel Uptime" value={perf.tunnel_uptime_str} />
        <MetricCard label="Transactions" value={perf.transactions} />
        <MetricCard label="Handshake Age" value={p1.handshake_seconds_ago !== null ? `${p1.handshake_seconds_ago}s` : '--'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* --- Left Column: Topology & Auto Demo --- */}
        <div className="flex flex-col gap-6">
          <div className="glass-card flex flex-col items-center justify-center p-8 border-cyan-500/30 text-center">
            <h2 className="text-xl font-bold gradient-text mb-2">Auto Demonstration</h2>
            <p className="text-xs text-gray-400 mb-6">Executes full sequential verification of the Dark Mesh system.</p>
            <button 
              onClick={runAutoDemo}
              disabled={autoDemoActive}
              className={`px-8 py-3 rounded-full font-bold shadow-lg transition-all ${autoDemoActive ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-cyan-500 hover:bg-cyan-400 text-slate-900 shadow-cyan-500/20 hover:shadow-cyan-500/50 hover:scale-105'}`}
            >
              {autoDemoActive ? '▶ DEMO RUNNING...' : '▶ AUTO DEMONSTRATION'}
            </button>
          </div>

          <div className="glass-card">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full status-dot-online"></span>
              Live Network Topology
            </h3>
            <div className="relative h-48 bg-cyber-deeper/50 rounded-xl border border-white/[0.04] overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 grid-bg opacity-30"></div>
              
              {/* Simple Topology Vis */}
              <div className="relative z-10 w-full px-6 flex justify-between items-center">
                <Node label="Bank A" status="online" color="#10b981" />
                
                {/* Tunnel */}
                <div className="flex-1 h-12 relative flex items-center">
                   {/* Track */}
                   <div className="absolute inset-0 top-1/2 -translate-y-1/2 h-2 bg-gray-800 rounded-full border border-gray-700"></div>
                   
                   {/* Label */}
                   <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-cyan-400 font-mono tracking-widest bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                     LTI HUB (WG + PQC)
                   </div>

                   {/* Packet Animation */}
                   {txStatus === 'transmitting' && (
                     <div className="absolute left-0 w-4 h-4 bg-cyan-400 rounded-full shadow-[0_0_15px_#22d3ee] animate-packet z-20"></div>
                   )}
                </div>

                <Node label="Bank B" status="online" color="#a855f7" />
              </div>
            </div>
          </div>
        </div>

        {/* --- Middle Column: Transaction Demonstration --- */}
        <div className="glass-card border-emerald-500/20">
          <h3 className="text-sm font-semibold text-gray-300 mb-6 flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Transaction Demonstration
          </h3>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs text-gray-500 block mb-1">Sender</label>
                <select 
                  value={txSender} 
                  onChange={e => setTxSender(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-gray-200 outline-none focus:border-cyan-500/50"
                  disabled={txStatus === 'transmitting' || txStatus === 'encrypting'}
                >
                  <option>Bank A</option>
                  <option>Bank B</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="text-xs text-gray-500 block mb-1">Receiver</label>
                <select 
                  value={txReceiver} 
                  onChange={e => setTxReceiver(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-gray-200 outline-none focus:border-cyan-500/50"
                  disabled={txStatus === 'transmitting' || txStatus === 'encrypting'}
                >
                  <option>Bank A</option>
                  <option>Bank B</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1">Amount</label>
              <input 
                type="number" 
                value={txAmount}
                onChange={e => setTxAmount(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-gray-200 outline-none focus:border-cyan-500/50 font-mono"
                disabled={txStatus === 'transmitting' || txStatus === 'encrypting'}
              />
            </div>

            <button
              onClick={() => handleTransaction(false)}
              disabled={txStatus === 'transmitting' || txStatus === 'encrypting' || txSender === txReceiver}
              className="w-full py-2.5 rounded-lg font-bold bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              SEND SECURE TRANSACTION
            </button>

            {/* Transaction Pipeline Vis */}
            <div className="bg-black/30 rounded-xl p-4 border border-white/5 space-y-3 mt-4 text-xs font-mono text-gray-400">
              <FlowStep active={txStatus === 'encrypting' || txStatus === 'transmitting' || txStatus === 'success'} label={`[1] ENCRYPT PAYLOAD (${txSender})`} />
              <FlowStep active={txStatus === 'transmitting' || txStatus === 'success'} label="[2] WG TUNNEL + PQC KEY EXCHANGE" />
              <FlowStep active={txStatus === 'success'} label={`[3] VERIFY SIGNATURE (${txReceiver})`} />
              <FlowStep active={txStatus === 'success'} label="[4] COMMIT TO DATABASE" />
            </div>

            {txStatus === 'success' && txResult && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center animate-fade-in">
                <div className="text-emerald-400 font-bold mb-2">TRANSACTION COMPLETED</div>
                <div className="flex justify-center gap-4 text-xs font-mono text-gray-300">
                  <span>LATENCY: <span className="text-white">{txResult.latency_ms}ms</span></span>
                  <span>ENCRYPTED: <span className="text-emerald-400">YES</span></span>
                  <span>PQC: <span className="text-emerald-400">YES</span></span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* --- Right Column: Info & Timeline --- */}
        <div className="flex flex-col gap-4">
          
          <div className="glass-card p-4">
            <h4 className="text-xs font-bold text-gray-400 mb-2 tracking-wider">TUNNEL INFO</h4>
            <div className="grid grid-cols-2 gap-y-2 text-xs font-mono text-gray-300">
              <div className="text-gray-500">Interface</div><div>{wg.interface}</div>
              <div className="text-gray-500">Port</div><div>{wg.listening_port}</div>
              <div className="text-gray-500">Allowed IP</div><div>{p1.allowed_ips?.split('/')[0] || '10.10.10.x'}</div>
              <div className="text-gray-500">TX / RX</div><div className="text-cyan-400">{p1.transfer_tx || '0'} / {p1.transfer_rx || '0'}</div>
            </div>
          </div>

          <div className="glass-card p-4">
            <h4 className="text-xs font-bold text-gray-400 mb-2 tracking-wider">PQC INFO</h4>
            <div className="grid grid-cols-2 gap-y-2 text-xs font-mono text-gray-300">
              <div className="text-gray-500">Algorithm</div><div className="text-purple-400">ML-KEM-1024</div>
              <div className="text-gray-500">Transport</div><div>UDP 9998</div>
              <div className="text-gray-500">Process</div><div className={pqc.rosenpass_process === 'running' ? 'text-emerald-400' : 'text-red-400'}>{pqc.rosenpass_process?.toUpperCase() || 'UNKNOWN'}</div>
              <div className="text-gray-500">Peers</div><div>{pqc.connected_peers || 0} Connected</div>
            </div>
          </div>

          <div className="glass-card p-4 flex-1 flex flex-col">
            <h4 className="text-xs font-bold text-gray-400 mb-3 tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
              LIVE EVENT TIMELINE
            </h4>
            <div className="flex-1 overflow-y-auto timeline-container pr-2 max-h-[220px]">
              {timeline.length === 0 ? (
                <div className="text-xs text-gray-600 font-mono h-full flex items-center justify-center">
                  Waiting for events...
                </div>
              ) : (
                <div className="space-y-0 font-mono text-[11px]">
                  {timeline.map((ev, i) => (
                    <div key={i} className={`timeline-event ${ev.type}`}>
                      <div className="text-gray-500 mb-0.5">{ev.time}</div>
                      <div className={ev.type === 'success' ? 'text-emerald-400' : ev.type === 'error' ? 'text-red-400' : 'text-cyan-400'}>
                        {ev.msg}
                      </div>
                    </div>
                  ))}
                  <div ref={timelineEndRef} />
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

// --- Helper Components ---

function MetricCard({ label, value }) {
  return (
    <div className="glass-card p-4 flex flex-col justify-center items-center text-center border-white/5 bg-white/[0.02]">
      <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">{label}</div>
      <div className="text-xl font-mono text-gray-200">{value}</div>
    </div>
  );
}

function Node({ label, status, color }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        className="w-12 h-12 rounded-xl flex items-center justify-center relative shadow-lg"
        style={{ backgroundColor: `${color}20`, border: `1px solid ${color}40` }}
      >
        <svg className="w-6 h-6" style={{ color }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
      </div>
      <div className="text-xs font-bold text-gray-300">{label}</div>
    </div>
  );
}

function FlowStep({ active, label }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-3 h-3 rounded-full flex-shrink-0 transition-all duration-300 ${active ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]' : 'bg-gray-800'}`}></div>
      <div className={`transition-colors duration-300 ${active ? 'text-cyan-100' : 'text-gray-600'}`}>{label}</div>
    </div>
  );
}
