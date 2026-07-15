"""
FastAPI application entry-point for the Dark Network Mesh + PQC VPN Monitoring Dashboard.

Responsibilities:
  - CORS configuration for frontend origins
  - Router registration (wireguard, rosenpass, banks, transactions, security)
  - Database table creation on startup
  - Seed data insertion for empty databases
  - Aggregated /api/status health endpoint
"""

import os
import asyncio
import subprocess
from datetime import datetime, timezone
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import httpx

from database.connection import engine, SessionLocal, Base
from database.models import Transaction
from routers import wireguard, rosenpass, banks, transactions, security, operations

load_dotenv()

# ── Environment ─────────────────────────────────────────────────────────────

LTI_IP = os.getenv("LTI_IP", "10.10.10.1")
BANK_A_IP = os.getenv("BANK_A_IP", "10.10.10.2")
BANK_B_IP = os.getenv("BANK_B_IP", "10.10.10.3")
BANK_A_PORT = os.getenv("BANK_A_PORT", "8000")
BANK_B_PORT = os.getenv("BANK_B_PORT", "8000")
WG_INTERFACE = os.getenv("WG_INTERFACE", "wg0")
HTTP_TIMEOUT = float(os.getenv("HTTP_TIMEOUT", "3"))
SUBPROCESS_TIMEOUT = int(os.getenv("SUBPROCESS_TIMEOUT", "5"))

# ── Seed Data ───────────────────────────────────────────────────────────────

SEED_TRANSACTIONS = [
    {
        "sender": "Bank A",
        "receiver": "Bank B",
        "amount": 50000.00,
        "status": "SUCCESS",
        "timestamp": datetime(2026, 7, 14, 8, 0, 0, tzinfo=timezone.utc),
    },
    {
        "sender": "Bank B",
        "receiver": "Bank A",
        "amount": 25000.00,
        "status": "SUCCESS",
        "timestamp": datetime(2026, 7, 14, 9, 15, 0, tzinfo=timezone.utc),
    },
    {
        "sender": "Bank A",
        "receiver": "Bank B",
        "amount": 75000.00,
        "status": "SUCCESS",
        "timestamp": datetime(2026, 7, 14, 10, 30, 0, tzinfo=timezone.utc),
    },
    {
        "sender": "Bank B",
        "receiver": "Bank A",
        "amount": 10000.00,
        "status": "FAILED",
        "timestamp": datetime(2026, 7, 14, 11, 45, 0, tzinfo=timezone.utc),
    },
    {
        "sender": "Bank A",
        "receiver": "Bank B",
        "amount": 120000.00,
        "status": "SUCCESS",
        "timestamp": datetime(2026, 7, 14, 12, 0, 0, tzinfo=timezone.utc),
    },
]


def _seed_database() -> None:
    """Insert sample transactions if the table is empty."""
    db = SessionLocal()
    try:
        count = db.query(Transaction).count()
        if count == 0:
            for data in SEED_TRANSACTIONS:
                txn = Transaction(**data)
                db.add(txn)
            db.commit()
    except Exception:
        db.rollback()
    finally:
        db.close()


# ── Lifespan ────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create database tables and seed data on startup."""
    Base.metadata.create_all(bind=engine)
    _seed_database()
    yield


# ── Application ─────────────────────────────────────────────────────────────

app = FastAPI(
    title="Dark Network Mesh — VPN Monitor API",
    description="Backend API for monitoring WireGuard tunnels, Rosenpass PQC, bank node connectivity, and transactions.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow dashboard frontends
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://192.168.136.10:3000",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(wireguard.router)
app.include_router(rosenpass.router)
app.include_router(banks.router)
app.include_router(transactions.router)
app.include_router(security.router)
app.include_router(operations.router)


# ── Aggregated Status ───────────────────────────────────────────────────────

@app.get("/api/status", tags=["System"])
async def aggregated_status():
    """
    Quick system-wide health check.
    Performs lightweight checks inline (subprocess + HTTP) rather than
    calling its own HTTP endpoints to avoid circular requests.
    """
    checked_at = datetime.now(timezone.utc).isoformat()

    # ── WireGuard check ─────────────────────────────────────────────────
    wg_status = "unknown"
    try:
        proc = subprocess.run(
            ["sudo", "wg", "show", WG_INTERFACE],
            capture_output=True,
            text=True,
            timeout=SUBPROCESS_TIMEOUT,
        )
        wg_status = "active" if proc.returncode == 0 and proc.stdout.strip() else "inactive"
    except Exception:
        wg_status = "error"

    # ── Rosenpass check ─────────────────────────────────────────────────
    rp_status = "unknown"
    try:
        proc = subprocess.run(
            ["ps", "aux"],
            capture_output=True,
            text=True,
            timeout=SUBPROCESS_TIMEOUT,
        )
        if proc.returncode == 0:
            has_rp = any(
                "rosenpass" in line.lower() and "grep" not in line.lower()
                for line in proc.stdout.splitlines()
            )
            rp_status = "running" if has_rp else "stopped"
    except Exception:
        rp_status = "error"

    # ── Bank probes (concurrent) ────────────────────────────────────────
    bank_a_online = False
    bank_b_online = False

    async def _probe(ip: str, port: str) -> bool:
        try:
            async with httpx.AsyncClient(timeout=HTTP_TIMEOUT) as client:
                r = await client.get(f"http://{ip}:{port}")
                return r.status_code < 500
        except Exception:
            return False

    try:
        bank_a_online, bank_b_online = await asyncio.gather(
            _probe(BANK_A_IP, BANK_A_PORT),
            _probe(BANK_B_IP, BANK_B_PORT),
        )
    except Exception:
        pass

    # ── Transaction summary ─────────────────────────────────────────────
    total_txns = 0
    try:
        db = SessionLocal()
        total_txns = db.query(Transaction).count()
        db.close()
    except Exception:
        pass

    return {
        "system": "Dark Network Mesh VPN Monitor",
        "lti_server": LTI_IP,
        "wireguard": wg_status,
        "rosenpass": rp_status,
        "bank_a": "online" if bank_a_online else "offline",
        "bank_b": "online" if bank_b_online else "offline",
        "total_transactions": total_txns,
        "checked_at": checked_at,
    }


@app.get("/", tags=["System"])
async def root():
    """Health-check root endpoint."""
    return {
        "service": "Dark Network Mesh — VPN Monitor API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
    }
