"""
SQLAlchemy ORM models for the VPN monitoring database.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime
from database.connection import Base


class Transaction(Base):
    """Records financial transactions between bank nodes over the VPN tunnel."""

    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    sender = Column(String(100), nullable=False, index=True)
    receiver = Column(String(100), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    timestamp = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )
    status = Column(String(20), default="SUCCESS", nullable=False)

    def to_dict(self) -> dict:
        """Serialize to dictionary for API responses."""
        return {
            "id": self.id,
            "sender": self.sender,
            "receiver": self.receiver,
            "amount": self.amount,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "status": self.status,
        }
