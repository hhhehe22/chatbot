import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearGeminiApiKeyFromSession,
  saveGeminiApiKeyToSession,
} from '../services/geminiClient.ts';
import type { ApiKeyStatus } from '../types/academic.ts';

interface ApiKeySettingsModalProps {
  isOpen: boolean;
  noticeMessage?: string | null;
  apiKeyStatus: ApiKeyStatus;
  onClose: () => void;
  onStatusChange: (nextStatus: ApiKeyStatus) => void;
}

export function getApiKeyStatusLabel(status: ApiKeyStatus): string {
  switch (status) {
    case 'verified':
      return '연결 확인됨';
    case 'configured':
      return '키 입력됨';
    default:
      return '미설정';
  }
}

export function ApiKeySettingsModal({
  isOpen,
  noticeMessage,
  apiKeyStatus,
  onClose,
  onStatusChange,
}: ApiKeySettingsModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setApiKeyInput('');
      setFeedbackError(null);
      setFeedbackSuccess(null);
      return;
    }

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasKey = apiKeyStatus === 'configured' || apiKeyStatus === 'verified';

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = apiKeyInput.trim();

    if (!trimmed || trimmed.length < 10 || /\s/.test(trimmed)) {
      setFeedbackError('공백 없이 올바른 Gemini API 키를 입력해 주세요.');
      setFeedbackSuccess(null);
      return;
    }

    try {
      saveGeminiApiKeyToSession(trimmed);
      setApiKeyInput('');
      setFeedbackError(null);
      setFeedbackSuccess(
        '현재 브라우저 탭의 sessionStorage에 임시 저장되었습니다. 질문하기로 실제 연결을 확인하세요.'
      );
      onStatusChange('configured');
    } catch {
      setFeedbackError('브라우저 sessionStorage에 저장하지 못했습니다. 브라우저 개인정보 설정을 확인해 주세요.');
      setFeedbackSuccess(null);
    }
  };

  const handleDelete = () => {
    clearGeminiApiKeyFromSession();
    setApiKeyInput('');
    setFeedbackError(null);
    setFeedbackSuccess('브라우저 sessionStorage에서 API 키를 삭제했습니다.');
    onStatusChange('none');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gemini-key-settings-title"
        className="w-full max-w-xl bg-white border border-[#E5E5E0] rounded-lg shadow-xl my-auto"
      >
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#ECECE7]">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#1E3A8A] shrink-0" />
            <h2
              id="gemini-key-settings-title"
              className="font-serif text-lg font-bold text-[#171717]"
            >
              Gemini API 키 설정
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="설정 창 닫기"
            className="p-2 text-[#6B6B65] hover:text-[#171717] hover:bg-[#F3F3EF] rounded-md transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {noticeMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 bg-[#F8F8F6] border border-[#1E3A8A]/30 rounded-md text-sm text-[#1E3A8A]"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{noticeMessage}</span>
            </div>
          )}

          {/* Current Key Status */}
          <div className="p-4 bg-[#F8F8F6] border border-[#E5E5E0] rounded-md">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
              {apiKeyStatus === 'verified' ? (
                <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0" />
              ) : apiKeyStatus === 'configured' ? (
                <KeyRound className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-[#6B6B65] shrink-0" />
              )}
              <span>현재 상태: {getApiKeyStatusLabel(apiKeyStatus)}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#52524E]">
              {apiKeyStatus === 'verified' &&
                '브라우저에서 Gemini API 호출이 정상 확인되었습니다. 사용 후 [키 삭제]를 누르거나 탭을 닫으면 키가 제거됩니다.'}
              {apiKeyStatus === 'configured' &&
                '현재 탭의 sessionStorage에 임시 저장되었습니다. [질문하기]를 눌러 실제 응답을 확인하세요.'}
              {apiKeyStatus === 'none' &&
                '입력된 Gemini API 키가 없습니다. 키를 입력하지 않아도 연습 모드(ON)나 학과 요람·학점표·학사일정 기능은 그대로 이용할 수 있습니다.'}
            </p>
          </div>

          {/* Security Notice for Static Browser Execution */}
          <div className="p-4 bg-[#FFFBEB] border border-[#F59E0B]/40 rounded-md space-y-1.5 text-xs leading-relaxed text-[#451A03]">
            <p className="font-semibold text-[13px] text-[#78350F]">
              정적 웹(GitHub Pages) 브라우저 직접 호출 보안 유의사항
            </p>
            <p>
              입력한 API 키는 현재 탭의 <span className="font-mono">sessionStorage</span>에만 임시
              보관되어 탭을 닫으면 자동으로 사라집니다. 다만 백엔드 없이 브라우저에서 직접 Gemini
              API를 호출하므로, 실행 중 브라우저 개발자 도구(네트워크 탭)에서는 요청 헤더를 볼 수
              있습니다.
            </p>
            <p className="text-[#78350F]/90">
              공용 PC에서는 사용 직후 반드시 [키 삭제]를 누르고, 키를 코드·캡처·대화창에 공유하지
              마세요. 노출이 의심되는 키는 Google AI Studio에서 즉시 폐기·재발급하세요.
            </p>
          </div>

          {/* Password-Masked Key Input Form */}
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label
                htmlFor="gemini-api-key-input"
                className="block text-xs font-semibold text-[#171717] mb-1.5"
              >
                본인의 Gemini API 키 입력
              </label>
              <input
                ref={inputRef}
                id="gemini-api-key-input"
                name="gemini-api-key"
                type="password"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza... 로 시작하는 Gemini API 키를 입력하세요"
                className="w-full px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-[#8A8A82] bg-white border border-[#D6D6CE] rounded-md focus:border-[#1E3A8A] focus:outline-none transition-colors duration-150"
              />
            </div>

            {feedbackError && (
              <p role="alert" className="text-xs font-medium text-[#991B1B]">
                {feedbackError}
              </p>
            )}
            {feedbackSuccess && (
              <p role="status" className="text-xs font-medium text-[#14532D]">
                {feedbackSuccess}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2.5">
                <button
                  type="submit"
                  disabled={apiKeyInput.trim().length === 0}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] rounded-md hover:bg-[#172D6E] transition-colors duration-150 whitespace-nowrap shrink-0 disabled:bg-[#9CA3AF] disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                >
                  <span>임시 저장</span>
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={!hasKey}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-[#991B1B] bg-white border border-[#E5E5E0] hover:bg-[#FEF2F2] hover:border-[#FCA5A5] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[#991B1B]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>키 삭제</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-sm font-medium text-[#52524E] hover:text-[#171717] hover:bg-[#F3F3EF] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                닫기
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
