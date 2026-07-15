import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:8000`;

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function getSystemStatus() {
  try {
    const response = await api.get('/api/status');
    return response.data;
  } catch (error) {
    console.error('[API] getSystemStatus failed:', error.message);
    return null;
  }
}

export async function getWireGuardStatus() {
  try {
    const response = await api.get('/api/wireguard/status');
    return response.data;
  } catch (error) {
    console.error('[API] getWireGuardStatus failed:', error.message);
    return null;
  }
}

export async function getPQCStatus() {
  try {
    const response = await api.get('/api/pqc/status');
    return response.data;
  } catch (error) {
    console.error('[API] getPQCStatus failed:', error.message);
    return null;
  }
}

export async function getBanksStatus() {
  try {
    const response = await api.get('/api/banks/status');
    return response.data;
  } catch (error) {
    console.error('[API] getBanksStatus failed:', error.message);
    return null;
  }
}

export async function getTransactions() {
  try {
    const response = await api.get('/api/transactions');
    return response.data;
  } catch (error) {
    console.error('[API] getTransactions failed:', error.message);
    return null;
  }
}

export async function getSecurityTests() {
  try {
    const response = await api.get('/api/security/tests');
    return response.data;
  } catch (error) {
    console.error('[API] getSecurityTests failed:', error.message);
    return null;
  }
}

export async function getOperationsStatus() {
  try {
    const response = await api.get('/api/operations/status');
    return response.data;
  } catch (error) {
    console.error('[API] getOperationsStatus failed:', error.message);
    return null;
  }
}

export async function simulateTransaction(payload) {
  try {
    const response = await api.post('/api/operations/transaction', payload);
    return response.data;
  } catch (error) {
    console.error('[API] simulateTransaction failed:', error.response?.data?.detail || error.message);
    throw error;
  }
}

export default api;
