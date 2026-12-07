from pydantic import BaseModel, Field


class ContactRequest(BaseModel):
    sender_name: str = Field(..., min_length=1, max_length=100, description="담당자 또는 회사명")
    sender_email: str = Field(
        ...,
        min_length=5,
        max_length=255,
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        description="회신받을 이메일 주소",
    )
    category: str = Field(default="채용 제안", max_length=50, description="문의 유형")
    message: str = Field(..., min_length=5, max_length=2000, description="문의 내용")
    website: str = Field(default="", max_length=200, description="스팸 방지용 허니팟 필드")


class ContactResponse(BaseModel):
    status: str = "ok"
    message: str
    saved_to_db: bool = True
