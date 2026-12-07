import logging
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.crud.contact_message import create_contact_message
from app.schemas.contact import ContactRequest, ContactResponse
from app.services.notify_service import send_contact_notifications
from app.services.rate_limiter import InMemoryRateLimiter

logger = logging.getLogger(__name__)

router = APIRouter()
contact_rate_limiter = InMemoryRateLimiter(
    max_requests=settings.CONTACT_RATE_LIMIT_PER_MINUTE,
    window_seconds=60,
)


@router.post("", response_model=ContactResponse)
async def submit_contact_message(
    request: Request,
    payload: ContactRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
) -> ContactResponse:
    """
    Hire Me 문의 접수 엔드포인트
    - IP 기반 Rate Limit 적용
    - 허니팟 필드(website)에 값이 들어온 봇 요청은 조용히 무시
    - DB(contact_messages) 선저장 후 BackgroundTasks로 이메일/웹훅 비동기 발송
    """
    client_ip = request.client.host if request.client else "unknown"
    if not contact_rate_limiter.is_allowed(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="잠시 후 다시 시도해 주세요. (문의 요청 한도 초과)",
        )

    # 허니팟 스팸 봇 차단 (봇에게는 성공한 것처럼 응답)
    if payload.website.strip():
        return ContactResponse(
            status="ok",
            message="문의가 정상적으로 접수되었습니다.",
            saved_to_db=False,
        )

    contact_id: Optional[int] = None
    saved_to_db = False

    try:
        record = await create_contact_message(
            db,
            client_ip=client_ip,
            sender_name=payload.sender_name.strip(),
            sender_email=payload.sender_email.strip(),
            category=payload.category.strip(),
            message=payload.message.strip(),
        )
        contact_id = record.id
        saved_to_db = True
    except Exception as exc:
        logger.warning("Failed to persist contact message to DB: %s", exc)
        await db.rollback()

    background_tasks.add_task(
        send_contact_notifications,
        contact_id=contact_id,
        sender_name=payload.sender_name.strip(),
        sender_email=payload.sender_email.strip(),
        category=payload.category.strip(),
        message=payload.message.strip(),
    )

    return ContactResponse(
        status="ok",
        message="문의가 성공적으로 접수되었습니다. 확인 후 빠르게 회신드리겠습니다!",
        saved_to_db=saved_to_db,
    )
