# Dark Network Mesh + Post-Quantum Cryptography (PQC) Monitoring Dashboard

This repository contains the source code for a thesis project demonstrating a secure **Dark Network Mesh** protected by **WireGuard VPN** and **Rosenpass** (Post-Quantum Cryptography). It includes a **FastAPI backend** for monitoring network activity and a **React (Vite) frontend** serving as a live Operations Center dashboard.

## 🏗 Architecture Overview

The system is deployed across multiple virtual machines running on a single presentation laptop via VirtualBox, mimicking a real-world secure banking environment.

| Node | Physical IP | VPN IP | OS | Role |
|------|------------|--------|----|------|
| **LTI Server** | `192.168.136.10` | `10.10.10.1` | Ubuntu Server | WireGuard Hub, Rosenpass, Dashboard Backend |
| **Bank A** | `192.168.136.20` | `10.10.10.2` | Ubuntu V2 | Banking API Service |
| **Bank B** | `192.168.136.30` | `10.10.10.3` | Kali Linux | Banking API Service & Internal Security Validation |
| **External Attacker**| `Separate VM`| `None` | Kali Linux | External Penetration Testing |

*Note: Bank B runs Kali Linux to double as an internal security validation node, simulating attacks from inside the network.*

## ✨ Features

- **WireGuard Tunnel Monitoring**: Real-time tracking of peer connections, handshakes, and bandwidth transfer.
- **Rosenpass PQC Verification**: Live monitoring of quantum-resistant key exchanges via UDP port 9998.
- **Bank Node Health Checks**: Concurrent HTTP probes through the encrypted tunnel to verify node uptime and latency.
- **Transaction Analytics**: End-to-end simulation of inter-bank financial transactions secured by the mesh network.
- **Security & Penetration Testing Dashboard**: Live aggregation of security tests (Nmap, Wireshark, Burp Suite) demonstrating network resilience.
- **Operations Center (SOC Panel)**: A highly aesthetic, real-time command center optimized for live thesis defense demonstrations.

---

## 🚀 Deployment Guide

### Prerequisites
- Python 3.10+ (for backend)
- Node.js 18+ (for frontend)
- VirtualBox (with VMs configured as per the architecture table)
- WireGuard and Rosenpass installed on the VMs

### 1. Backend Deployment (Run on LTI VM)

The backend acts as the monitoring agent and must run on the **LTI Server** (10.10.10.1).

```bash
# Clone the repository
git clone git@github.com:wildandaffabdillah/darknetwork.git
cd darknetwork/backend

# Create virtual environment and install dependencies
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run the FastAPI server (accessible from the host laptop)
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 2. Frontend Deployment (Run on Windows Presentation Laptop)

The frontend is accessed via a browser on the main host laptop during the presentation.

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

*Note: The frontend will automatically route API requests to `http://192.168.136.10:8000` when accessed via the VM's network IP.*

---

## 🎯 Live Demonstration Flow (Thesis Defense)

1. **Initial State**: Show the **Dashboard** page. Explain the WireGuard and Rosenpass panels confirming that the quantum-resistant tunnel is active.
2. **Operations Center**: Navigate to the **Operations Center** from the sidebar.
3. **Transaction Simulation**: Click "Simulate Secure Transaction" to trigger a real HTTP probe to Bank A and Bank B over the VPN. Observe the live data packet animations turning green upon success.
4. **Security Validation**: Present the **Security** panel, showing live proof that external penetration tests (from the Attacker VM) were blocked, while internal tests (from Bank B) pass cleanly.

---

## 🛠 Tech Stack

- **Backend**: FastAPI, SQLAlchemy, SQLite, Python `subprocess` (for network probing)
- **Frontend**: React.js, Vite, TailwindCSS, Chart.js
- **Network Stack**: WireGuard, Rosenpass (Classic McEliece)
