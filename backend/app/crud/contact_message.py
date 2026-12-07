from typing import Optional

from sqlalchemy import update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.contact_message import ContactMessage


async def create_contact_message(
    db: AsyncSession,
    *,
    client_ip: str,
    sender_name: str,
    sender_email: str,
    category: str,
    message: str,
) -> ContactMessage:
    """Hire Me 문의 내용을 DB에 저장합니다."""
    record = ContactMessage(
        client_ip=client_ip,
        sender_name=sender_name,
        sender_email=sender_email,
        category=category,
        message=message,
        notified=False,
    )
    db.add(record)
    await db.flush()
    return record


async def mark_contact_notified(
    db: AsyncSession,
    *,
    contact_id: Optional[int],
) -> None:
    """알림(이메일/웹훅) 발송 성공 여부를 DB에 갱신합니다."""
    if contact_id is None:
        return
    await db.execute(
        update(ContactMessage)
        .where(ContactMessage.id == contact_id)
        .values(notified=True)
    )
    await db.commit()
