import React, { useState, useEffect, useCallback } from 'react';
import {
  getWireGuardStatus,
  getPQCStatus,
  getBanksStatus,
  getTransactions,
  getSecurityTests,
} from '../services/api.js';

import NetworkTopology from '../components/NetworkTopology.jsx';
import WireGuardPanel from '../components/WireGuardPanel.jsx';
import RosenpassPanel from '../components/RosenpassPanel.jsx';
import BankStatusPanel from '../components/BankStatusPanel.jsx';
import TransactionChart from '../components/TransactionChart.jsx';
import SecurityPanel from '../components/SecurityPanel.jsx';
import EvidencePanel from '../components/EvidencePanel.jsx';

const REFRESH_INTERVAL = 10000; // 10 seconds

export default function Dashboard() {
  const [wireGuardData, setWireGuardData] = useState(null);
  const [pqcData, setPqcData] = useState(null);
  const [banksData, setBanksData] = useState(null);
  const [transactionData, setTransactionData] = useState(null);
  const [securityData, setSecurityData] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchAllData = useCallback(async () => {
    setIsRefreshing(true);

    // Fetch all data in parallel — each call is independent and error-safe
    const [wg, pqc, banks, tx, security] = await Promise.all([
      getWireGuardStatus(),
      getPQCStatus(),
      getBanksStatus(),
      getTransactions(),
      getSecurityTests(),
    ]);

    // Only update state if we got data (don't overwrite good data with null)
    if (wg !== null) setWireGuardData(wg);
    if (pqc !== null) setPqcData(pqc);
    if (banks !== null) setBanksData(banks);
    if (tx !== null) setTransactionData(tx);
    if (security !== null) setSecurityData(security);

    setLastRefresh(new Date());
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchAllData]);

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 animate-fade-in">
      {/* Refresh indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-gray-200">System Overview</h2>
          {isRefreshing && (
            <div className="flex items-center gap-1.5 text-xs text-cyan-400">
              <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refreshing...
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          {lastRefresh && (
            <span className="text-[11px] text-gray-600">
              Last update: {lastRefresh.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={fetchAllData}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-gray-400 hover:text-gray-200 hover:bg-white/[0.08] transition-all duration-200 disabled:opacity-50 flex items-center gap-1.5"
          >
            <svg className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Row 1: Network Topology (full width) */}
      <section>
        <NetworkTopology wireGuardData={wireGuardData} banksData={banksData} />
      </section>

      {/* Row 2: WireGuard + Rosenpass (side by side) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WireGuardPanel data={wireGuardData} />
        <RosenpassPanel data={pqcData} />
      </section>

      {/* Row 3: Bank Status (full width) */}
      <section>
        <BankStatusPanel data={banksData} />
      </section>

      {/* Row 4: Transaction Chart (full width) */}
      <section>
        <TransactionChart data={transactionData} />
      </section>

      {/* Row 5: Security Panel + Evidence Panel (side by side) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SecurityPanel data={securityData} />
        <EvidencePanel
          wireGuardData={wireGuardData}
          pqcData={pqcData}
          banksData={banksData}
          securityData={securityData}
        />
      </section>

      {/* Footer */}
      <footer className="text-center py-6 border-t border-white/[0.04]">
        <p className="text-[11px] text-gray-600">
          Dark Network Mesh VPN + Post-Quantum Cryptography — Monitoring Dashboard
        </p>
        <p className="text-[10px] text-gray-700 mt-1">
          Protected by WireGuard + Rosenpass PQC | Auto-refresh every {REFRESH_INTERVAL / 1000}s
        </p>
      </footer>
    </div>
  );
}
