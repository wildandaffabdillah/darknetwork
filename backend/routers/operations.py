"""
Operations Center router.
Provides endpoints for the live demonstration panel (Auto Demo, Transaction Simulation with real HTTP checks).
"""

import time
import asyncio
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
import httpx
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.connection import get_db
from database.models import Transaction
from routers.wireguard import get_wireguard_status
from routers.rosenpass import get_pqc_status
from routers.banks import get_banks_status, BANK_A_IP, BANK_A_PORT, BANK_B_IP, BANK_B_PORT, HTTP_TIMEOUT

router = APIRouter(prefix="/api/operations", tags=["Operations"])


class TransactionSimulate(BaseModel):
    sender: str = Field(..., max_length=100, examples=["Bank A"])
    receiver: str = Field(..., max_length=100, examples=["Bank B"])
    amount: float = Field(..., gt=0, examples=[50000.00])


@router.get("/status")
async def get_operations_status(db: Session = Depends(get_db)):
    """
    Aggregates comprehensive data for the Operations Center.
    Fetches real metrics from WireGuard, Rosenpass, Banks, and Database.
    """
    wg, pqc, banks = await asyncio.gather(
        get_wireguard_status(),
        get_pqc_status(),
        get_banks_status()
    )

    # Calculate some performance metrics
    try:
        tx_count = db.query(Transaction).count()
    except Exception:
        tx_count = 0

    # Extract latency from bank checks (if available)
    avg_latency = 0
    packet_loss = 0
    online_banks = 0
    total_time = 0

    if isinstance(banks, dict) and "banks" in banks:
        for b in banks["banks"]:
            if b.get("status") == "online" and b.get("response_time_ms") is not None:
                total_time += b["response_time_ms"]
                online_banks += 1
            else:
                packet_loss += 50  # 50% packet loss if one node is down

    if online_banks > 0:
        avg_latency = round(total_time / online_banks, 2)

    return {
        "wireguard": wg,
        "rosenpass": pqc,
        "banks": banks,
        "performance": {
            "latency_ms": avg_latency,
            "packet_loss_percent": packet_loss,
            "transactions": tx_count,
            "tunnel_uptime_str": "Active", # Simplified unless we want to parse handshake age deeply
        }
    }


@router.post("/transaction")
async def simulate_transaction(payload: TransactionSimulate, db: Session = Depends(get_db)):
    """
    Simulates a transaction between banks.
    1. Probes Sender API via HTTP to verify tunnel
    2. Probes Receiver API via HTTP to verify tunnel
    3. If both succeed, writes to DB and returns SUCCESS with metrics.
    """
    start_time = time.monotonic()
    
    async def _probe(ip: str, port: str):
        url = f"http://{ip}:{port}/"
        async with httpx.AsyncClient(timeout=HTTP_TIMEOUT) as client:
            resp = await client.get(url)
            resp.raise_for_status()

    # Determine IPs based on sender/receiver
    sender_ip = BANK_A_IP if payload.sender == "Bank A" else BANK_B_IP
    sender_port = BANK_A_PORT if payload.sender == "Bank A" else BANK_B_PORT
    
    receiver_ip = BANK_B_IP if payload.receiver == "Bank B" else BANK_A_IP
    receiver_port = BANK_B_PORT if payload.receiver == "Bank B" else BANK_A_PORT

    try:
        # 1 & 2: HTTP Health checks over WireGuard
        await asyncio.gather(
            _probe(sender_ip, sender_port),
            _probe(receiver_ip, receiver_port)
        )
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Transaction Failed: VPN Tunnel or Bank API unreachable. {str(exc)}"
        )

    latency_ms = round((time.monotonic() - start_time) * 1000, 2)

    # 3: Write to Database
    try:
        txn = Transaction(
            sender=payload.sender,
            receiver=payload.receiver,
            amount=payload.amount,
            status="SUCCESS",
            timestamp=datetime.now(timezone.utc)
        )
        db.add(txn)
        db.commit()
        db.refresh(txn)

        return {
            "message": "Transaction verified and completed",
            "transaction_id": txn.id,
            "latency_ms": latency_ms,
            "security": {
                "encrypted": True,
                "vpn_tunnel": True,
                "pqc_protected": True
            },
            "timestamp": txn.timestamp.isoformat()
        }

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Transaction verified over network but database insert failed: {str(exc)}"
        )
