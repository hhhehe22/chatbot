import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Trash2,
} from 'lucide-react';
import type { AnswerCardItem } from '../types/academic.ts';

interface AnswerCardProps {
  card: AnswerCardItem;
  indexNumber: number;
  isBusy: boolean;
  onToggleSave: (id: string) => void;
  onDelete: (id: string) => void;
  onAskFollowUp: (question: string, department: string) => void;
}

export function AnswerCard({
  card,
  indexNumber,
  isBusy,
  onToggleSave,
  onDelete,
  onAskFollowUp,
}: AnswerCardProps) {
  const [copied, setCopied] = useState(false);
  const [showReferenceCompare, setShowReferenceCompare] = useState(false);
  const isRefusalCard = card.practiceType === 'refusal';

  const paragraphs = card.details
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleCopy = async () => {
    const formatted = [
      `[${card.department} · ${card.category}] ${card.title}`,
      `질문: ${card.question}`,
      '',
      card.summary,
      '',
      card.details,
      '',
      ...card.keyPoints.map((kp) => `- ${kp.label}: ${kp.value}`),
      '',
      `담당 안내처: ${card.officeContact}`,
      `유의사항: ${card.caution}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      className={`bg-white border rounded-lg p-6 sm:p-8 transition-colors duration-150 ${
        isRefusalCard ? 'border-[#D97706]/45' : 'border-[#E5E5E0]'
      }`}
      aria-label={`${card.title} 학사 안내 카드`}
    >
      {/* Top Unboxed Metadata Row & Card Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECECE7]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6B65]">
          <span className="font-mono tabular-nums text-[#1E3A8A] font-medium">
            {String(indexNumber).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#3F3F3B]">{card.department}</span>
          <span aria-hidden="true">·</span>
          <span>{card.category}</span>
          {card.practiceType === 'normal' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#92400E]">연습 모드 (가짜 응답 · 정상 예시)</span>
            </>
          )}
          {card.practiceType === 'refusal' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#9A3412]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>연습 모드 (가짜 응답 · 자료 밖 거절 예시)</span>
              </span>
            </>
          )}
          {card.usedReference && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#14532D] font-medium">첨부 원문 기반</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{card.createdAt}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleSave(card.id)}
            aria-pressed={card.saved}
            aria-label={card.saved ? '카드 저장 해제' : '카드 저장'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
              card.saved
                ? 'bg-[#1E3A8A]/10 text-[#1E3A8A]'
                : 'text-[#6B6B65] hover:bg-[#F3F3EF] hover:text-[#171717]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${card.saved ? 'fill-[#1E3A8A]' : ''}`} />
            <span>{card.saved ? '저장됨' : '저장'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="답변 내용 복사"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#6B6B65] rounded-md hover:bg-[#F3F3EF] hover:text-[#171717] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#14532D]" />
                <span className="text-[#14532D]">복사됨</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>복사</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onDelete(card.id)}
            aria-label="답변 카드 삭제"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#6B6B65] rounded-md hover:bg-[#F3F3EF] hover:text-[#991B1B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="sr-only sm:not-sr-only">삭제</span>
          </button>
        </div>
      </div>

      {/* Question Echo */}
      <div className="mt-5 text-sm text-[#52524E]">
        <span className="font-semibold text-[#1E3A8A] mr-2">질문</span>
        <span>{card.question}</span>
      </div>

      {/* Answer Headline & Direct Summary */}
      <h3 className="mt-2.5 font-serif text-xl sm:text-[1.35rem] font-semibold leading-snug text-[#171717] text-balance">
        {card.title}
      </h3>

      <p className="mt-3 text-[15px] sm:text-base font-medium leading-relaxed text-[#262624]">
        {card.summary}
      </p>

      {/* Truncation Notice */}
      {card.isTruncated && (
        <p className="mt-3 text-xs font-medium text-[#9A3412]">
          안내: 응답 길이 제한에 도달해 뒷부분이 생략되었을 수 있습니다. 세부 항목을 나누어 다시
          질문해 주세요.
        </p>
      )}

      {/* Structured Key Points Definition Grid */}
      {card.keyPoints.length > 0 && (
        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 border-t border-[#ECECE7]">
          {card.keyPoints.map((point, idx) => (
            <div
              key={`${point.label}-${idx}`}
              className="py-3 border-b border-[#ECECE7] flex flex-col gap-0.5"
            >
              <dt className="text-xs font-medium text-[#6B6B65]">{point.label}</dt>
              <dd className="text-sm font-medium text-[#171717] tabular-nums">{point.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Detailed Explanation Prose */}
      {paragraphs.length > 0 && (
        <div className="mt-6 space-y-3.5 text-[15px] leading-[1.75] text-[#333330] max-w-prose">
          {paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      )}

      {/* Source Comparison Drawer (for verifying accuracy against attached reference text) */}
      {card.referenceExcerpt && (
        <div className="mt-6 pt-4 border-t border-[#ECECE7]">
          <button
            type="button"
            onClick={() => setShowReferenceCompare((prev) => !prev)}
            aria-expanded={showReferenceCompare}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>입력한 참고 원문과 비교 확인</span>
            {showReferenceCompare ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showReferenceCompare && (
            <div className="mt-3 p-4 bg-[#F8F8F6] border border-[#E5E5E0] rounded-md text-xs leading-relaxed text-[#3F3F3B] whitespace-pre-wrap max-h-56 overflow-y-auto">
              {card.referenceExcerpt}
            </div>
          )}
        </div>
      )}

      {/* Institutional Reference & Caution Footnote */}
      <div className="mt-6 pt-5 border-t border-[#ECECE7] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] leading-relaxed">
        <div>
          <p className="font-semibold text-[#171717]">담당 안내처 및 확인 경로</p>
          <p className="mt-1 text-[#52524E]">{card.officeContact}</p>
        </div>
        <div>
          <p className="font-semibold text-[#171717]">정확성 검토 및 유의사항</p>
          <p className="mt-1 text-[#52524E]">{card.caution}</p>
        </div>
      </div>

      {/* Follow-up Interactive Prompts */}
      {card.followUpQuestions.length > 0 && (
        <div className="mt-6 pt-5 border-t border-[#ECECE7]">
          <p className="text-xs font-medium text-[#6B6B65] mb-2.5">이어서 질문하기</p>
          <div className="flex flex-col gap-2">
            {card.followUpQuestions.map((followUp, idx) => (
              <button
                key={`${followUp}-${idx}`}
                type="button"
                disabled={isBusy}
                onClick={() => onAskFollowUp(followUp, card.department)}
                className="group flex items-center justify-between gap-3 w-full text-left px-3.5 py-2.5 text-sm text-[#262624] bg-[#F8F8F6] hover:bg-[#EFEFEA] rounded-md transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
              >
                <span>{followUp}</span>
                <ArrowRight className="w-4 h-4 text-[#6B6B65] group-hover:text-[#1E3A8A] group-hover:translate-x-0.5 transition-all duration-150 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
