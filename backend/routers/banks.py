"""
Bank node health-check endpoint.
Probes Bank A and Bank B over the WireGuard tunnel using their VPN IPs.
Measures response time and reports online/offline status.
"""

import os
import time
from datetime import datetime, timezone
from fastapi import APIRouter
import httpx
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/api/banks", tags=["Bank Nodes"])

BANK_A_IP = os.getenv("BANK_A_IP", "10.10.10.2")
BANK_B_IP = os.getenv("BANK_B_IP", "10.10.10.3")
BANK_A_PORT = os.getenv("BANK_A_PORT", "8000")
BANK_B_PORT = os.getenv("BANK_B_PORT", "8000")
HTTP_TIMEOUT = float(os.getenv("HTTP_TIMEOUT", "3"))

# In-memory tracking for last_seen timestamps
_last_seen: dict[str, str | None] = {
    "Bank A": None,
    "Bank B": None,
}


async def _probe_bank(name: str, ip: str, port: str) -> dict:
    """
    Send an HTTP GET to a bank node and measure response time.
    Returns structured status dict — never raises.
    """
    url = f"http://{ip}:{port}"
    checked_at = datetime.now(timezone.utc).isoformat()

    try:
        async with httpx.AsyncClient(timeout=HTTP_TIMEOUT) as client:
            start = time.monotonic()
            response = await client.get(url)
            elapsed_ms = round((time.monotonic() - start) * 1000, 2)

        # Successful response — update last_seen
        _last_seen[name] = checked_at

        return {
            "name": name,
            "url": url,
            "status": "online",
            "http_code": response.status_code,
            "response_time_ms": elapsed_ms,
            "last_seen": _last_seen[name],
            "error": None,
            "checked_at": checked_at,
        }

    except httpx.ConnectTimeout:
        return {
            "name": name,
            "url": url,
            "status": "offline",
            "http_code": None,
            "response_time_ms": None,
            "last_seen": _last_seen[name],
            "error": f"Connection timed out after {HTTP_TIMEOUT}s",
            "checked_at": checked_at,
        }

    except httpx.ConnectError as exc:
        return {
            "name": name,
            "url": url,
            "status": "offline",
            "http_code": None,
            "response_time_ms": None,
            "last_seen": _last_seen[name],
            "error": f"Connection refused or unreachable: {str(exc)}",
            "checked_at": checked_at,
        }

    except httpx.ReadTimeout:
        return {
            "name": name,
            "url": url,
            "status": "offline",
            "http_code": None,
            "response_time_ms": None,
            "last_seen": _last_seen[name],
            "error": f"Read timed out after {HTTP_TIMEOUT}s",
            "checked_at": checked_at,
        }

    except Exception as exc:
        return {
            "name": name,
            "url": url,
            "status": "offline",
            "http_code": None,
            "response_time_ms": None,
            "last_seen": _last_seen[name],
            "error": f"Unexpected error: {str(exc)}",
            "checked_at": checked_at,
        }


@router.get("/status")
async def get_banks_status():
    """
    Concurrently probe both bank nodes and return their health status.
    Always returns a structured response — never crashes.
    """
    import asyncio

    bank_a_task = _probe_bank("Bank A", BANK_A_IP, BANK_A_PORT)
    bank_b_task = _probe_bank("Bank B", BANK_B_IP, BANK_B_PORT)

    bank_a_result, bank_b_result = await asyncio.gather(
        bank_a_task, bank_b_task, return_exceptions=True
    )

    # Safeguard: if gather returned an exception object instead of a dict
    if isinstance(bank_a_result, Exception):
        bank_a_result = {
            "name": "Bank A",
            "url": f"http://{BANK_A_IP}:{BANK_A_PORT}",
            "status": "offline",
            "http_code": None,
            "response_time_ms": None,
            "last_seen": _last_seen["Bank A"],
            "error": f"Probe failed: {str(bank_a_result)}",
            "checked_at": datetime.now(timezone.utc).isoformat(),
        }
    if isinstance(bank_b_result, Exception):
        bank_b_result = {
            "name": "Bank B",
            "url": f"http://{BANK_B_IP}:{BANK_B_PORT}",
            "status": "offline",
            "http_code": None,
            "response_time_ms": None,
            "last_seen": _last_seen["Bank B"],
            "error": f"Probe failed: {str(bank_b_result)}",
            "checked_at": datetime.now(timezone.utc).isoformat(),
        }

    online_count = sum(
        1 for b in [bank_a_result, bank_b_result] if b["status"] == "online"
    )

    return {
        "total_banks": 2,
        "online": online_count,
        "offline": 2 - online_count,
        "banks": [bank_a_result, bank_b_result],
    }
