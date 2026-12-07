import html
import logging
from typing import Optional

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.core.http_client import get_http_client
from app.crud.contact_message import mark_contact_notified

logger = logging.getLogger(__name__)

RESEND_API_URL = "https://api.resend.com/emails"


async def send_contact_notifications(
    *,
    contact_id: Optional[int],
    sender_name: str,
    sender_email: str,
    category: str,
    message: str,
) -> None:
    """
    FastAPI BackgroundTasks에서 실행되는 비동기 알림 발송기.
    - RESEND_API_KEY + CONTACT_RECEIVER_EMAIL 설정 시 Resend API로 이메일 발송
    - DISCORD_WEBHOOK_URL 설정 시 Discord 채널로 즉시 알림 발송
    """
    client = get_http_client()
    sent_any = False

    # 1. Resend 이메일 발송 (HTTPS 443 기반이라 클라우드 서버 SMTP 차단 영향을 받지 않음)
    if settings.RESEND_API_KEY.strip() and settings.CONTACT_RECEIVER_EMAIL.strip():
        safe_name = html.escape(sender_name)
        safe_email = html.escape(sender_email)
        safe_category = html.escape(category)
        safe_message = html.escape(message).replace("\n", "<br/>")

        email_payload = {
            "from": settings.CONTACT_FROM_EMAIL,
            "to": [settings.CONTACT_RECEIVER_EMAIL.strip()],
            "reply_to": sender_email,
            "subject": f"[포트폴리오 문의] [{category}] {sender_name}",
            "html": (
                f"<h3>포트폴리오 Hire Me 문의가 도착했습니다.</h3>"
                f"<p><strong>유형:</strong> {safe_category}</p>"
                f"<p><strong>보낸 분:</strong> {safe_name} ({safe_email})</p>"
                f"<hr/>"
                f"<p>{safe_message}</p>"
            ),
        }
        try:
            res = await client.post(
                RESEND_API_URL,
                headers={"Authorization": f"Bearer {settings.RESEND_API_KEY.strip()}"},
                json=email_payload,
            )
            res.raise_for_status()
            sent_any = True
        except Exception as exc:
            logger.warning("Failed to send contact email via Resend: %s", exc)

    # 2. Discord 웹훅 알림 (선택 사항)
    if settings.DISCORD_WEBHOOK_URL.strip():
        discord_payload = {
            "content": (
                f"**[포트폴리오 Hire Me 문의]**\n"
                f"- 유형: {category}\n"
                f"- 보낸 분: {sender_name} ({sender_email})\n"
                f"- 내용:\n{message}"
            )
        }
        try:
            res = await client.post(
                settings.DISCORD_WEBHOOK_URL.strip(),
                json=discord_payload,
            )
            res.raise_for_status()
            sent_any = True
        except Exception as exc:
            logger.warning("Failed to send Discord webhook notification: %s", exc)

    # 3. 알림 발송 성공 시 DB notified 상태 갱신
    if sent_any and contact_id is not None:
        try:
            async with AsyncSessionLocal() as session:
                await mark_contact_notified(session, contact_id=contact_id)
        except Exception as exc:
            logger.warning("Failed to update notified status in DB: %s", exc)
