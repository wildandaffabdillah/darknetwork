"""
Security test results endpoint.
Reads pre-recorded security evidence from a JSON file.
"""

import json
import os
from fastapi import APIRouter

router = APIRouter(prefix="/api/security", tags=["Security"])

# Resolve path relative to this file's location → backend/data/security_logs.json
_DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
_SECURITY_LOGS_PATH = os.path.join(_DATA_DIR, "security_logs.json")


@router.get("/tests")
async def get_security_tests():
    """
    Return security test results from the evidence log file.
    Handles missing file gracefully.
    """
    try:
        with open(_SECURITY_LOGS_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)

        return {
            "total_tests": len(data) if isinstance(data, list) else 0,
            "tests": data,
        }

    except FileNotFoundError:
        return {
            "total_tests": 0,
            "tests": [],
            "error": "Security logs file not found. Run security tests first.",
        }

    except json.JSONDecodeError as exc:
        return {
            "total_tests": 0,
            "tests": [],
            "error": f"Malformed security logs JSON: {str(exc)}",
        }

    except Exception as exc:
        return {
            "total_tests": 0,
            "tests": [],
            "error": f"Failed to read security logs: {str(exc)}",
        }
