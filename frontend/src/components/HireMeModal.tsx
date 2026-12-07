"use client";

import { FormEvent, useEffect, useState } from "react";
import { PROFILE } from "@/data/profile";

interface HireMeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CONTACT_CATEGORIES = ["채용 제안", "커피챗", "프로젝트 협업", "기타"];

const MESSAGE_TEMPLATES: Record<string, string> = {
  "채용 제안":
    "안녕하세요, [회사명] 채용 담당자입니다.\n백엔드 포지션 관련하여 티타임/면접을 제안드리고 싶습니다.\n\n- 포지션:\n- 희망 일정:",
  커피챗:
    "안녕하세요! 포트폴리오를 인상 깊게 보고 가벼운 커피챗을 요청드립니다.\n\n- 소속:\n- 나누고 싶은 이야기:",
  "프로젝트 협업":
    "안녕하세요! 함께 진행해보고 싶은 프로젝트가 있어 연락드립니다.\n\n- 프로젝트 주제:\n- 예상 일정:",
  기타: "",
};

export default function HireMeModal({ isOpen, onClose }: HireMeModalProps) {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [category, setCategory] = useState("채용 제안");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // 스팸 봇 차단용 허니팟
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const applyTemplate = (selectedCategory: string) => {
    setCategory(selectedCategory);
    if (!message.trim() || Object.values(MESSAGE_TEMPLATES).includes(message)) {
      setMessage(MESSAGE_TEMPLATES[selectedCategory] || "");
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.socials.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // 클립보드 권한 제한 시 무시
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText("");

    if (!senderName.trim() || !senderEmail.trim() || message.trim().length < 5) {
      setErrorText("이름/회사명, 이메일, 문의 내용(5자 이상)을 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/api/v1/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_name: senderName.trim(),
          sender_email: senderEmail.trim(),
          category,
          message: message.trim(),
          website,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        setIsSuccess(true);
        setSenderName("");
        setSenderEmail("");
        setMessage("");
      } else {
        const errData = await response.json().catch(() => ({}));
        setErrorText(
          errData.detail ||
            "전송 중 문제가 발생했습니다. 아래 이메일로 직접 연락해 주세요."
        );
      }
    } catch {
      clearTimeout(timeoutId);
      setErrorText(
        "서버에 연결하지 못했습니다. 아래 이메일 주소를 복사해 직접 연락해 주세요."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setErrorText("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-on-surface/40 backdrop-blur-sm p-4"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-lg bg-surface-container-lowest rounded-[2rem] p-6 md:p-8 cute-shadow border border-outline-variant/20 relative animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="닫기"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {isSuccess ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-secondary-container text-primary flex items-center justify-center mx-auto mb-4">
              <span
                className="material-symbols-outlined text-[32px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                mark_email_read
              </span>
            </div>
            <h2 className="font-headline-md text-2xl font-bold text-primary mb-2">
              문의가 접수되었습니다
            </h2>
            <p className="font-body-base text-sm text-on-surface-variant mb-6">
              남겨주신 소중한 메시지는 DB에 안전하게 저장되었으며,
              <br />
              확인 후 빠르게 회신드리겠습니다.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="bg-primary text-on-primary rounded-full px-8 py-3 font-body-base font-bold cute-button-shadow hover:scale-105 transition-transform cursor-pointer"
            >
              확인
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <span className="inline-block bg-error-container text-on-error-container px-3 py-1 rounded-full font-label-caps text-label-caps mb-2">
                Contact
              </span>
              <h2 className="font-headline-md text-2xl font-bold text-primary">
                Contact / 연락하기
              </h2>
              <p className="font-body-base text-sm text-on-surface-variant mt-1">
                채용 제안이나 궁금한 점을 남겨주시면 이메일로 빠르게 회신드립니다.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 문의 유형 선택 */}
              <div>
                <label className="block text-xs font-bold text-secondary mb-2">
                  문의 유형 (클릭 시 기본 양식이 채워집니다)
                </label>
                <div className="flex flex-wrap gap-2">
                  {CONTACT_CATEGORIES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => applyTemplate(item)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        category === item
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-high text-on-surface-variant hover:bg-secondary-container"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* 담당자/회사명 & 이메일 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-secondary mb-1">
                    성함 / 회사명 *
                  </label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="예: 홍길동 / OO테크"
                    className="w-full rounded-2xl bg-surface-container-low border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-secondary mb-1">
                    회신받을 이메일 *
                  </label>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="hr@company.com"
                    className="w-full rounded-2xl bg-surface-container-low border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* 숨김 허니팟 필드 */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              {/* 내용 */}
              <div>
                <label className="block text-xs font-bold text-secondary mb-1">
                  문의 내용 *
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="채용 포지션, 티타임 일정 등 자유롭게 작성해 주세요."
                  className="w-full rounded-2xl bg-surface-container-low border border-outline-variant/30 px-4 py-3 text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                />
              </div>

              {errorText && (
                <p className="text-xs font-semibold text-error bg-error-container/30 px-3 py-2 rounded-xl">
                  {errorText}
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:text-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    content_copy
                  </span>
                  {copiedEmail
                    ? "이메일 복사됨!"
                    : `직접 보내기: ${PROFILE.socials.email}`}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto bg-primary text-on-primary rounded-full px-7 py-2.5 font-body-base text-sm font-bold cute-button-shadow hover:scale-105 transition-transform disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "전송 중..." : "문의 보내기"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
