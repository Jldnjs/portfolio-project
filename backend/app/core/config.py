from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        # 로컬 venv 실행 시 루트 .env를 읽고, Docker Compose에서는 주입된 환경변수를 우선 사용합니다.
        env_file=("../.env", ".env"),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ── 프로젝트 정보 ──────────────────────────
    PROJECT_NAME: str = "Portfolio API"
    VERSION: str = "0.1.0"
    DESCRIPTION: str = "FastAPI + PostgreSQL + Next.js 포트폴리오 백엔드"
    API_V1_STR: str = "/api/v1"

    # ── 데이터베이스 ───────────────────────────
    DATABASE_URL: str

    # ── JWT 인증 ───────────────────────────────
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # ── AI / Gemini LLM ────────────────────────
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    CHAT_RATE_LIMIT_PER_MINUTE: int = 15
    PORTFOLIO_CONTEXT_PATH: str = "app/data/portfolio_context.md"

    # ── Contact / Notification ──────────────────
    RESEND_API_KEY: str = ""
    CONTACT_RECEIVER_EMAIL: str = ""
    CONTACT_FROM_EMAIL: str = "Portfolio <onboarding@resend.dev>"
    DISCORD_WEBHOOK_URL: str = ""
    CONTACT_RATE_LIMIT_PER_MINUTE: int = 5

    # ── CORS ──────────────────────────────────────────
    # pydantic-settings v2에서 List[str] 환경변수는 JSON 형식이어야 해서
    # str로 받아 property에서 분리합니다 (예: "http://a,http://b")
    BACKEND_CORS_ORIGINS: str = "http://localhost:3000"

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.BACKEND_CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
