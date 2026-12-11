import { KeyRound } from 'lucide-react';
import type { ApiKeyStatus } from '../types/academic.ts';

interface HeaderProps {
  apiKeyStatus: ApiKeyStatus;
  practiceMode: boolean;
  onTogglePracticeMode: () => void;
  onOpenApiKeySettings: () => void;
}

export function Header({
  apiKeyStatus,
  practiceMode,
  onTogglePracticeMode,
  onOpenApiKeySettings,
}: HeaderProps) {
  const hasKey = apiKeyStatus === 'configured' || apiKeyStatus === 'verified';

  return (
    <header className="sticky top-0 z-30 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E5E5E0]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          className="font-serif text-base sm:text-lg font-bold tracking-tight text-[#171717] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
        >
          인문대학 학사안내
        </a>

        <nav
          aria-label="주요 섹션 이동"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#52524E]"
        >
          <a
            href="#qa-desk"
            className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            학사 질의응답
          </a>
          <a
            href="#departments"
            className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            전공별 요람
          </a>
          <a
            href="#credits"
            className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            졸업이수 기준
          </a>
          <a
            href="#calendar"
            className="hover:text-[#171717] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            주요 학사일정
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={practiceMode}
            aria-label={`연습 모드 (가짜 응답) ${practiceMode ? 'ON' : 'OFF'}`}
            onClick={onTogglePracticeMode}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
              practiceMode
                ? 'bg-[#FFFBEB] border-[#D97706]/50 text-[#78350F]'
                : 'bg-white border-[#D6D6CE] text-[#3F3F3B] hover:bg-[#EFEFEA]'
            }`}
          >
            <span className="hidden sm:inline">연습 모드 (가짜 응답)</span>
            <span className="sm:hidden">연습 모드</span>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors duration-150 ${
                practiceMode ? 'bg-[#B45309]' : 'bg-[#C7C7BE]'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                  practiceMode ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span className="font-mono font-semibold tabular-nums w-6 text-left">
              {practiceMode ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenApiKeySettings}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
              hasKey
                ? 'text-[#171717] bg-white border border-[#D6D6CE] hover:bg-[#EFEFEA]'
                : 'text-white bg-[#1E3A8A] hover:bg-[#172D6E]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden sm:inline">Gemini API 키 설정</span>
            <span className="sm:hidden">API 키</span>
          </button>
        </div>
      </div>
    </header>
  );
}
