"""
Transaction CRUD endpoints.
Stores and retrieves financial transactions between bank nodes.
"""

from datetime import datetime, date, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import func

from database.connection import get_db
from database.models import Transaction

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])


# ── Request / Response Schemas ──────────────────────────────────────────────

class TransactionCreate(BaseModel):
    sender: str = Field(..., max_length=100, examples=["Bank A"])
    receiver: str = Field(..., max_length=100, examples=["Bank B"])
    amount: float = Field(..., gt=0, examples=[25000.00])
    status: str = Field(default="SUCCESS", max_length=20, examples=["SUCCESS"])


# ── Endpoints ───────────────────────────────────────────────────────────────

@router.get("")
def list_transactions(db: Session = Depends(get_db)):
    """
    Return all transactions with a summary.
    Summary includes total count, today's count, total amount, and failed count.
    """
    try:
        all_txns = db.query(Transaction).order_by(Transaction.timestamp.desc()).all()

        today_start = datetime.combine(date.today(), datetime.min.time())
        today_txns = (
            db.query(Transaction)
            .filter(Transaction.timestamp >= today_start)
            .count()
        )

        total_amount = db.query(func.coalesce(func.sum(Transaction.amount), 0)).scalar()
        failed_count = (
            db.query(Transaction)
            .filter(Transaction.status != "SUCCESS")
            .count()
        )

        return {
            "summary": {
                "total_transactions": len(all_txns),
                "today_transactions": today_txns,
                "total_amount": round(float(total_amount), 2),
                "failed_transactions": failed_count,
            },
            "transactions": [t.to_dict() for t in all_txns],
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve transactions: {str(exc)}",
        )


@router.post("", status_code=201)
def create_transaction(
    payload: TransactionCreate,
    db: Session = Depends(get_db),
):
    """Create a new transaction record."""
    try:
        txn = Transaction(
            sender=payload.sender,
            receiver=payload.receiver,
            amount=payload.amount,
            status=payload.status,
        )
        db.add(txn)
        db.commit()
        db.refresh(txn)

        return {
            "message": "Transaction created",
            "transaction": txn.to_dict(),
        }

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create transaction: {str(exc)}",
        )
