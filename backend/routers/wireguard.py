"""
WireGuard VPN tunnel status endpoint.
Runs `wg show` locally on the LTI server and parses the output into structured JSON.
"""

import os
import subprocess
import time
from datetime import datetime, timezone
from fastapi import APIRouter
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/api/wireguard", tags=["WireGuard"])

WG_INTERFACE = os.getenv("WG_INTERFACE", "wg0")
SUBPROCESS_TIMEOUT = int(os.getenv("SUBPROCESS_TIMEOUT", "5"))
BANK_A_PHYSICAL_IP = os.getenv("BANK_A_PHYSICAL_IP", "192.168.136.20")
BANK_B_PHYSICAL_IP = os.getenv("BANK_B_PHYSICAL_IP", "192.168.136.30")

# Handshake older than 180s → considered disconnected
HANDSHAKE_THRESHOLD_SECONDS = 180


def _resolve_peer_name(endpoint: str) -> str:
    """Map a peer endpoint IP to a human-friendly name."""
    if BANK_A_PHYSICAL_IP in endpoint:
        return "Bank A"
    if BANK_B_PHYSICAL_IP in endpoint:
        return "Bank B"
    return f"Unknown ({endpoint})"


def _parse_handshake_age(handshake_str: str) -> tuple[int | None, str]:
    """
    Parse WireGuard handshake strings like '1 minute, 23 seconds ago' into
    total seconds elapsed and a status label.
    Returns (seconds_ago, status).
    """
    if not handshake_str or handshake_str.strip() == "(none)":
        return None, "disconnected"

    total_seconds = 0
    parts = handshake_str.lower().replace(" ago", "").split(",")
    for part in parts:
        part = part.strip()
        tokens = part.split()
        if len(tokens) >= 2:
            try:
                value = int(tokens[0])
            except ValueError:
                continue
            unit = tokens[1]
            if "hour" in unit:
                total_seconds += value * 3600
            elif "minute" in unit:
                total_seconds += value * 60
            elif "second" in unit:
                total_seconds += value

    status = "connected" if total_seconds <= HANDSHAKE_THRESHOLD_SECONDS else "disconnected"
    return total_seconds, status


def _parse_wg_output(raw: str) -> dict:
    """
    Parse the multi-section output of `wg show` into a structured dictionary.
    Each section starts with either 'interface:' or 'peer:'.
    """
    result = {
        "interface": WG_INTERFACE,
        "public_key": None,
        "listening_port": None,
        "peers": [],
    }

    current_peer: dict | None = None

    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue

        if line.startswith("interface:"):
            result["interface"] = line.split(":", 1)[1].strip()
        elif line.startswith("public key:"):
            if current_peer is not None:
                current_peer["public_key"] = line.split(":", 1)[1].strip()
            else:
                result["public_key"] = line.split(":", 1)[1].strip()
        elif line.startswith("listening port:"):
            result["listening_port"] = line.split(":", 1)[1].strip()
        elif line.startswith("peer:"):
            # Save previous peer if exists
            if current_peer is not None:
                result["peers"].append(current_peer)
            current_peer = {
                "public_key": line.split(":", 1)[1].strip(),
                "endpoint": None,
                "latest_handshake": None,
                "handshake_seconds_ago": None,
                "status": "disconnected",
                "transfer_rx": None,
                "transfer_tx": None,
                "allowed_ips": None,
                "name": "Unknown",
            }
        elif line.startswith("endpoint:") and current_peer is not None:
            endpoint = line.split(":", 1)[1].strip()
            current_peer["endpoint"] = endpoint
            current_peer["name"] = _resolve_peer_name(endpoint)
        elif line.startswith("latest handshake:") and current_peer is not None:
            hs_str = line.split(":", 1)[1].strip()
            current_peer["latest_handshake"] = hs_str
            seconds_ago, status = _parse_handshake_age(hs_str)
            current_peer["handshake_seconds_ago"] = seconds_ago
            current_peer["status"] = status
        elif line.startswith("transfer:") and current_peer is not None:
            transfer = line.split(":", 1)[1].strip()
            # Format: "X.XX MiB received, Y.YY MiB sent"
            parts = transfer.split(",")
            if len(parts) == 2:
                current_peer["transfer_rx"] = parts[0].strip()
                current_peer["transfer_tx"] = parts[1].strip()
            else:
                current_peer["transfer_rx"] = transfer
        elif line.startswith("allowed ips:") and current_peer is not None:
            current_peer["allowed_ips"] = line.split(":", 1)[1].strip()

    # Append last peer
    if current_peer is not None:
        result["peers"].append(current_peer)

    return result


@router.get("/status")
async def get_wireguard_status():
    """
    Query local WireGuard interface status via subprocess.
    Returns parsed interface info, peer list with connection status.
    """
    checked_at = datetime.now(timezone.utc).isoformat()

    try:
        proc = subprocess.run(
            ["sudo", "wg", "show", WG_INTERFACE],
            capture_output=True,
            text=True,
            timeout=SUBPROCESS_TIMEOUT,
        )

        if proc.returncode != 0:
            return {
                "status": "error",
                "error": proc.stderr.strip() or f"wg show exited with code {proc.returncode}",
                "interface": WG_INTERFACE,
                "peers": [],
                "checked_at": checked_at,
            }

        parsed = _parse_wg_output(proc.stdout)

        # Determine overall tunnel status from peers
        connected_peers = [p for p in parsed["peers"] if p["status"] == "connected"]
        overall_status = "connected" if connected_peers else "disconnected"

        return {
            "status": overall_status,
            "interface": parsed["interface"],
            "public_key": parsed["public_key"],
            "listening_port": parsed["listening_port"],
            "connected_peers": len(connected_peers),
            "total_peers": len(parsed["peers"]),
            "peers": parsed["peers"],
            "checked_at": checked_at,
        }

    except subprocess.TimeoutExpired:
        return {
            "status": "error",
            "error": f"wg show timed out after {SUBPROCESS_TIMEOUT}s",
            "interface": WG_INTERFACE,
            "peers": [],
            "checked_at": checked_at,
        }
    except FileNotFoundError:
        return {
            "status": "error",
            "error": "wg command not found — WireGuard tools may not be installed",
            "interface": WG_INTERFACE,
            "peers": [],
            "checked_at": checked_at,
        }
    except Exception as exc:
        return {
            "status": "error",
            "error": f"Unexpected error: {str(exc)}",
            "interface": WG_INTERFACE,
            "peers": [],
            "checked_at": checked_at,
        }
