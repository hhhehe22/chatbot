import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  KeyRound,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import { AnswerCard } from './components/AnswerCard.tsx';
import {
  ApiKeySettingsModal,
  getApiKeyStatusLabel,
} from './components/ApiKeySettingsModal.tsx';
import { Header } from './components/Header.tsx';
import { ReferenceSidebar } from './components/ReferenceSidebar.tsx';
import {
  createPracticeSampleCards,
  DEPARTMENTS,
  HERO_LIBRARY_IMAGE,
  INITIAL_SAMPLE_CARD,
  QUICK_QUESTIONS,
} from './data/humanitiesData.ts';
import {
  GeminiClientError,
  generateAcademicAnswerWithGemini,
  getStoredGeminiApiKey,
} from './services/geminiClient.ts';
import type { AnswerCardItem, ApiKeyStatus } from './types/academic.ts';

const STORAGE_KEY = 'humanities_academic_advisor_cards_v1';
const PRACTICE_MODE_STORAGE_KEY = 'humanities_academic_advisor_practice_mode_v1';
const MAX_QUESTION_CHARS = 1000;
const MAX_REFERENCE_CHARS = 6500;
const PRACTICE_DELAY_MS = 500;

function formatKoreanTime(date: Date): string {
  return date.toLocaleTimeString('ko-KR', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function loadSavedCards(): AnswerCardItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [INITIAL_SAMPLE_CARD];
    const parsed = JSON.parse(raw) as AnswerCardItem[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return [INITIAL_SAMPLE_CARD];
  } catch {
    return [INITIAL_SAMPLE_CARD];
  }
}

export default function App() {
  const [cards, setCards] = useState<AnswerCardItem[]>(() => loadSavedCards());
  const [questionInput, setQuestionInput] = useState('');
  const [referenceText, setReferenceText] = useState('');
  const [showReferenceInput, setShowReferenceInput] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('인문대학 전체');
  const [filterMode, setFilterMode] = useState<'all' | 'saved'>('all');

  const [apiKeyStatus, setApiKeyStatus] = useState<ApiKeyStatus>(() =>
    getStoredGeminiApiKey() ? 'configured' : 'none'
  );
  const [practiceMode, setPracticeMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(PRACTICE_MODE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{
    question: string;
    department: string;
    referenceText: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorRequiresKey, setErrorRequiresKey] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const cardsAnchorRef = useRef<HTMLDivElement | null>(null);
  const practiceTimerRef = useRef<number | null>(null);

  // Persist Q&A cards locally (Gemini API key is stored ONLY in sessionStorage)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // Ignore storage quota errors
    }
  }, [cards]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRACTICE_MODE_STORAGE_KEY, String(practiceMode));
    } catch {
      // Ignore storage errors
    }
  }, [practiceMode]);

  useEffect(() => {
    return () => {
      if (practiceTimerRef.current !== null) {
        window.clearTimeout(practiceTimerRef.current);
      }
    };
  }, []);

  const savedCount = useMemo(() => cards.filter((c) => c.saved).length, [cards]);

  const visibleCards = useMemo(() => {
    if (filterMode === 'saved') {
      return cards.filter((c) => c.saved);
    }
    return cards;
  }, [cards, filterMode]);

  const hasApiKey = apiKeyStatus === 'configured' || apiKeyStatus === 'verified';

  const openSettings = (notice: string | null = null) => {
    setSettingsNotice(notice);
    setIsSettingsOpen(true);
  };

  const focusComposer = () => {
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 180);
  };

  const submitQuestion = async (
    rawQuestion: string,
    departmentOverride?: string,
    referenceOverride?: string
  ) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) {
      setErrorMessage('질문 내용을 먼저 입력해 주세요.');
      setErrorRequiresKey(false);
      inputRef.current?.focus();
      return;
    }
    if (isLoading) return;

    const deptToUse = departmentOverride ?? selectedDepartment;
    const refToUse = (referenceOverride ?? referenceText).trim();
    setSelectedDepartment(deptToUse);

    // Practice mode ON: skip real AI API call completely and show 2 sample cards after 0.5s
    if (practiceMode) {
      setErrorMessage(null);
      setErrorRequiresKey(false);
      setIsLoading(true);
      setPendingQuestion(trimmed);
      setFilterMode('all');

      if (practiceTimerRef.current !== null) {
        window.clearTimeout(practiceTimerRef.current);
      }

      practiceTimerRef.current = window.setTimeout(() => {
        practiceTimerRef.current = null;
        const [normalSample, refusalSample] = createPracticeSampleCards({
          question: trimmed,
          department: deptToUse,
          referenceExcerpt: refToUse || undefined,
          createdAt: formatKoreanTime(new Date()),
        });

        setCards((prev) => [normalSample, refusalSample, ...prev]);
        setQuestionInput('');
        setLastAttempt(null);
        setIsLoading(false);
        setPendingQuestion(null);

        window.setTimeout(() => {
          cardsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }, PRACTICE_DELAY_MS);
      return;
    }

    // Real mode: check sessionStorage Gemini API key before calling @google/genai
    if (!getStoredGeminiApiKey()) {
      setApiKeyStatus('none');
      const msg =
        'Gemini API 키가 입력되지 않았습니다. 상단의 [Gemini API 키 설정]에서 본인 키를 먼저 입력하거나, [연습 모드]를 ON으로 켜서 체험해 보세요.';
      setQuestionInput(trimmed);
      setErrorMessage(msg);
      setErrorRequiresKey(true);
      openSettings(msg);
      return;
    }

    setErrorMessage(null);
    setErrorRequiresKey(false);
    setIsLoading(true);
    setPendingQuestion(trimmed);
    setLastAttempt({
      question: trimmed,
      department: deptToUse,
      referenceText: refToUse,
    });
    setFilterMode('all');

    const recentHistory = cards
      .filter((c) => !c.isSample)
      .slice(0, 3)
      .map((c) => ({
        question: c.question,
        department: c.department,
        summary: c.summary,
      }));

    try {
      const answer = await generateAcademicAnswerWithGemini({
        question: trimmed,
        department: deptToUse,
        referenceText: refToUse,
        recentHistory,
      });

      setApiKeyStatus('verified');

      const newCard: AnswerCardItem = {
        ...answer,
        id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        question: trimmed,
        department: deptToUse,
        referenceExcerpt: refToUse ? refToUse : undefined,
        createdAt: formatKoreanTime(new Date()),
        saved: false,
      };

      setCards((prev) => [newCard, ...prev]);
      setQuestionInput('');
      setLastAttempt(null);

      window.setTimeout(() => {
        cardsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      if (err instanceof GeminiClientError) {
        const needsKey = err.code === 'NO_KEY' || err.code === 'AUTH_FAILED';
        setErrorRequiresKey(needsKey);
        setErrorMessage(err.message);
        if (err.code === 'NO_KEY') {
          setApiKeyStatus('none');
          openSettings(err.message);
        } else if (err.code === 'AUTH_FAILED') {
          openSettings(err.message);
        }
      } else {
        setErrorRequiresKey(false);
        setErrorMessage(
          '답변을 생성하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
        );
      }
    } finally {
      setIsLoading(false);
      setPendingQuestion(null);
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitQuestion(questionInput);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submitQuestion(questionInput);
    }
  };

  const handleToggleSave = (id: string) => {
    setCards((prev) =>
      prev.map((card) => (card.id === id ? { ...card, saved: !card.saved } : card))
    );
  };

  const handleDeleteCard = (id: string) => {
    setCards((prev) => prev.filter((card) => card.id !== id));
  };

  const handleClearNonSaved = () => {
    setCards((prev) => prev.filter((c) => c.saved));
  };

  const handleTogglePracticeMode = () => {
    if (practiceTimerRef.current !== null) {
      window.clearTimeout(practiceTimerRef.current);
      practiceTimerRef.current = null;
      setIsLoading(false);
      setPendingQuestion(null);
    }
    setErrorMessage(null);
    setErrorRequiresKey(false);
    setPracticeMode((prev) => !prev);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#171717]">
      <Header
        apiKeyStatus={apiKeyStatus}
        practiceMode={practiceMode}
        onTogglePracticeMode={handleTogglePracticeMode}
        onOpenApiKeySettings={() => openSettings(null)}
      />

      <main className="flex-1 w-full max-w-[1240px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {/* Institutional Split Hero + Question Composer */}
        <section
          id="qa-desk"
          aria-label="인문대학 전공 학사 질의응답"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          {/* Left Focal Zone: Headline + Interactive Question Composer */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#E5E5E0] rounded-lg p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#6B6B65]">
                  인문대학 학사지원 데스크 · Gemini 전공·졸업 상담
                </span>
                <button
                  type="button"
                  onClick={() => openSettings(null)}
                  className="inline-flex items-center gap-1.5 font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Gemini API 키: {getApiKeyStatusLabel(apiKeyStatus)}</span>
                </button>
              </div>

              <h1 className="mt-2.5 font-serif text-3xl sm:text-[2.25rem] font-bold leading-[1.25] tracking-tight text-[#171717] text-balance">
                인문대 학생을 위한 전공·학사 안내 챗봇
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-[#52524E] max-w-2xl">
                전공필수 이수 기준, 복수·부전공 학점, 졸업논문 및 외국어 인증, 수강신청 절차까지
                질문하면 핵심 항목별 안내 카드로 정리해 드립니다.
              </p>

              {/* Inline mode / API key guidance text */}
              {practiceMode ? (
                <p className="mt-2.5 text-xs font-medium text-[#92400E]">
                  연습 모드(가짜 응답) ON · 실제 AI API를 호출하지 않고 0.5초 뒤 정상 답변 예시
                  1건과 자료 밖 질문 거절 예시 1건을 표시합니다. 최종 확인 시 상단 스위치를 OFF로
                  전환하세요.
                </p>
              ) : !hasApiKey ? (
                <div className="mt-3 p-3 bg-[#F8F8F6] border border-[#E5E5E0] rounded-md flex flex-wrap items-center justify-between gap-2 text-xs text-[#3F3F3B]">
                  <span>
                    실제 AI 답변을 받으려면 본인의 Gemini API 키를 입력해 주세요(탭을 닫으면 자동
                    삭제).
                  </span>
                  <button
                    type="button"
                    onClick={() => openSettings(null)}
                    className="font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    API 키 입력하기
                  </button>
                </div>
              ) : (
                <p className="mt-2.5 text-xs text-[#6B6B65]">
                  {apiKeyStatus === 'verified'
                    ? 'Gemini API 연결이 확인되었습니다. 키는 현재 브라우저 탭의 sessionStorage에만 보관되며 탭을 닫으면 사라집니다.'
                    : 'Gemini API 키가 현재 탭에 임시 저장되었습니다. [질문하기]를 눌러 실제 답변을 확인하세요.'}
                </p>
              )}
            </div>

            <form onSubmit={handleFormSubmit} className="mt-6 space-y-4">
              {/* Department Selector Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label
                  htmlFor="department-select"
                  className="text-xs font-semibold text-[#3F3F3B]"
                >
                  소속 학과 / 상담 범위
                </label>
                <select
                  id="department-select"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  disabled={isLoading}
                  className="w-full sm:w-56 px-3 py-2 text-sm text-[#171717] bg-[#F8F8F6] border border-[#DFDFD8] rounded-md focus-visible:outline-2 focus-visible:outline-[#1E3A8A] disabled:opacity-60"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Question Input + [질문하기] Button */}
              <div>
                <label htmlFor="academic-question-input" className="sr-only">
                  전공 및 학사 관련 질문 입력창
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                  <textarea
                    ref={inputRef}
                    id="academic-question-input"
                    rows={3}
                    maxLength={MAX_QUESTION_CHARS}
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    onKeyDown={handleTextareaKeyDown}
                    disabled={isLoading}
                    placeholder="예: 국어국문학과 복수전공 이수 학점과 졸업논문 제출 시기를 알려주세요."
                    className="flex-1 resize-none px-4 py-3 text-[15px] leading-relaxed text-[#171717] placeholder:text-[#8A8A82] bg-[#F8F8F6] border border-[#DFDFD8] rounded-md focus:bg-white focus:border-[#1E3A8A] focus:outline-none transition-colors duration-150 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 sm:min-w-[128px] text-[15px] font-semibold text-white bg-[#1E3A8A] rounded-md hover:bg-[#172D6E] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 disabled:bg-[#9CA3AF] disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>답변 중</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>질문하기</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6B65]">
                  <span>Enter로 바로 질문 · Shift+Enter로 줄바꿈</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowReferenceInput((prev) => !prev)}
                      className="inline-flex items-center gap-1 font-medium text-[#3F3F3B] hover:text-[#1E3A8A] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>
                        학사요람·공지 원문 붙이기
                        {referenceText.trim().length > 0 ? ' (입력됨)' : ' (선택)'}
                      </span>
                      {showReferenceInput ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <span className="font-mono tabular-nums">
                      {questionInput.length}/{MAX_QUESTION_CHARS}
                    </span>
                  </div>
                </div>
              </div>

              {/* Optional Official Academic Regulation / Notice Excerpt for Source Verification */}
              {showReferenceInput && (
                <div className="pt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="reference-document-input"
                      className="font-semibold text-[#3F3F3B]"
                    >
                      우리 학교 학사요람·공지 원문 (선택)
                    </label>
                    <span className="font-mono tabular-nums text-[#6B6B65]">
                      {referenceText.length}/{MAX_REFERENCE_CHARS}
                    </span>
                  </div>
                  <textarea
                    id="reference-document-input"
                    rows={3}
                    maxLength={MAX_REFERENCE_CHARS}
                    value={referenceText}
                    onChange={(e) => setReferenceText(e.target.value)}
                    disabled={isLoading}
                    placeholder="학과 공지나 학사요람 문구를 붙여넣으면, 해당 원문에 근거해 답변하고 카드에서 원문과 대조할 수 있습니다."
                    className="w-full resize-y px-3.5 py-2.5 text-sm leading-relaxed text-[#171717] placeholder:text-[#8A8A82] bg-[#F8F8F6] border border-[#DFDFD8] rounded-md focus:bg-white focus:border-[#1E3A8A] focus:outline-none transition-colors duration-150 disabled:opacity-60"
                  />
                </div>
              )}

              {/* Quick Suggested Question Triggers */}
              <div className="pt-3 border-t border-[#ECECE7]">
                <p className="text-xs font-medium text-[#6B6B65] mb-2">자주 묻는 학사 질문 예시</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_QUESTIONS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={isLoading}
                      onClick={() => void submitQuestion(item.question, item.department)}
                      className="px-3 py-1.5 text-xs font-medium text-[#3F3F3B] bg-[#F8F8F6] hover:bg-[#EFEFEA] hover:text-[#1E3A8A] border border-[#E5E5E0] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          </div>

          {/* Right Editorial Photography Frame */}
          <figure className="lg:col-span-5 flex flex-col bg-white border border-[#E5E5E0] rounded-lg overflow-hidden">
            <div className="relative flex-1 min-h-[240px] lg:min-h-0 bg-[#ECECE7]">
              {!heroImageError ? (
                <img
                  src={HERO_LIBRARY_IMAGE}
                  alt="자연광이 들어오는 인문대학 열람실과 서가 전경"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EFEFEA] to-[#E2E4EC]">
                  <BookOpen className="w-10 h-10 text-[#1E3A8A] mb-3" />
                  <p className="font-serif text-lg font-semibold text-[#171717]">
                    인문대학 학사안내실
                  </p>
                  <p className="mt-1 text-xs text-[#52524E]">
                    전공 이수 · 졸업 요건 · 학사 규정 상담
                  </p>
                </div>
              )}
            </div>
            <figcaption className="px-5 py-3.5 border-t border-[#ECECE7] text-xs text-[#6B6B65] flex items-center justify-between gap-4">
              <span className="truncate">인문대학 열람실 · 학사안내 및 전공 요람 아카이브</span>
              <span className="font-mono tabular-nums shrink-0 text-[#3F3F3B]">8개 학과</span>
            </figcaption>
          </figure>
        </section>

        {/* Operational Utility Strip (Unboxed Metadata) */}
        <div className="mt-6 py-3.5 border-y border-[#E5E5E0] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-[#52524E]">
          <div className="flex flex-wrap items-center gap-2">
            <span>상담 범위: 국어·영어·사학·철학·중문·독문·불문·언어학</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">표준 졸업학점: 130학점</span>
            <span aria-hidden="true">·</span>
            <span>
              실행 모드:{' '}
              {practiceMode
                ? '연습 모드 (가짜 응답 ON)'
                : `Gemini 직접 호출 (${getApiKeyStatusLabel(apiKeyStatus)})`}
            </span>
          </div>
          <span className="text-[#6B6B65]">
            AI 답변은 참고용이며 최종 학사 기준은 학사포털·원문과 대조해 확인하세요
          </span>
        </div>

        {/* Main 2-Column Workspace: Answer Cards Feed + Reference Sidebar */}
        <div
          ref={cardsAnchorRef}
          className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start scroll-mt-20"
        >
          {/* Left Column (68%): Answer Cards Stream */}
          <section className="lg:col-span-8 space-y-5" aria-label="학사 안내 답변 카드 목록">
            {/* Filter Bar & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-serif text-xl font-semibold text-[#171717]">
                  학사 안내 답변 카드
                </h2>
                <span className="text-xs text-[#6B6B65] tabular-nums">
                  총 {visibleCards.length}건
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div
                  role="tablist"
                  aria-label="답변 카드 보기 필터"
                  className="inline-flex items-center p-1 bg-[#EFEFEA] rounded-md"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filterMode === 'all'}
                    onClick={() => setFilterMode('all')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      filterMode === 'all'
                        ? 'bg-white text-[#171717] shadow-xs'
                        : 'text-[#52524E] hover:text-[#171717]'
                    }`}
                  >
                    전체 카드 ({cards.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filterMode === 'saved'}
                    onClick={() => setFilterMode('saved')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      filterMode === 'saved'
                        ? 'bg-white text-[#171717] shadow-xs'
                        : 'text-[#52524E] hover:text-[#171717]'
                    }`}
                  >
                    저장한 카드 ({savedCount})
                  </button>
                </div>

                {cards.some((c) => !c.saved) && (
                  <button
                    type="button"
                    onClick={handleClearNonSaved}
                    className="text-xs font-medium text-[#6B6B65] hover:text-[#991B1B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    미저장 비우기
                  </button>
                )}
              </div>
            </div>

            {/* Error State Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="flex flex-col sm:flex-row sm:items-start gap-3 p-4 bg-white border border-[#FCA5A5] rounded-lg text-sm text-[#991B1B]"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">안내 답변을 생성하지 못했습니다</p>
                  <p className="mt-1 text-[#7F1D1D] leading-relaxed">{errorMessage}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {errorRequiresKey ? (
                      <button
                        type="button"
                        onClick={() => openSettings(errorMessage)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-md hover:bg-[#172D6E] transition-colors duration-150 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Gemini API 키 설정 열기</span>
                      </button>
                    ) : (
                      lastAttempt && (
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() =>
                            void submitQuestion(
                              lastAttempt.question,
                              lastAttempt.department,
                              lastAttempt.referenceText
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#171717] bg-[#F8F8F6] border border-[#DFDFD8] rounded-md hover:bg-[#EFEFEA] transition-colors duration-150 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>다시 시도</span>
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => setErrorMessage(null)}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#7F1D1D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Loading Skeleton Card */}
            {isLoading && pendingQuestion && (
              <div
                aria-live="polite"
                className="bg-white border border-[#1E3A8A]/35 rounded-lg p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#ECECE7]">
                  <div className="flex items-center gap-2 text-xs text-[#1E3A8A] font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{selectedDepartment}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {practiceMode
                        ? '연습 모드 샘플 카드 준비 중 (API 미호출)'
                        : 'Gemini 학사 안내 카드 작성 중'}
                    </span>
                  </div>
                </div>
                <div className="mt-5 text-sm text-[#52524E]">
                  <span className="font-semibold text-[#1E3A8A] mr-2">질문</span>
                  <span>{pendingQuestion}</span>
                </div>
                <div className="mt-5 space-y-3">
                  <div className="h-6 w-2/3 bg-[#EFEFEA] rounded" />
                  <div className="h-4 w-full bg-[#F3F3EF] rounded" />
                  <div className="h-4 w-5/6 bg-[#F3F3EF] rounded" />
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#ECECE7]">
                  <div className="h-10 bg-[#F8F8F6] rounded" />
                  <div className="h-10 bg-[#F8F8F6] rounded" />
                </div>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && visibleCards.length === 0 ? (
              <div className="bg-white border border-[#E5E5E0] rounded-lg p-10 text-center">
                <p className="font-serif text-lg font-semibold text-[#171717]">
                  {filterMode === 'saved'
                    ? '저장해 둔 학사 안내 카드가 없습니다'
                    : '아직 생성된 학사 안내 카드가 없습니다'}
                </p>
                <p className="mt-2 text-sm text-[#6B6B65]">
                  {filterMode === 'saved'
                    ? '자주 확인해야 할 답변 카드의 [저장] 버튼을 눌러 보관해 보세요.'
                    : '위 질문 입력창에 전공이나 졸업요건에 관한 질문을 입력하고 [질문하기]를 눌러 보세요.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (filterMode === 'saved') {
                      setFilterMode('all');
                    } else {
                      focusComposer();
                    }
                  }}
                  className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172D6E] transition-colors duration-150 cursor-pointer"
                >
                  {filterMode === 'saved' ? '전체 카드 보기' : '질문 입력하기'}
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {visibleCards.map((card, idx) => (
                  <AnswerCard
                    key={card.id}
                    card={card}
                    indexNumber={visibleCards.length - idx}
                    isBusy={isLoading}
                    onToggleSave={handleToggleSave}
                    onDelete={handleDeleteCard}
                    onAskFollowUp={(q, dept) => void submitQuestion(q, dept)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Column (32%): Humanities Academic Reference Sidebar */}
          <div className="lg:col-span-4">
            <ReferenceSidebar
              selectedDepartment={selectedDepartment}
              isBusy={isLoading}
              onSelectDepartmentOnly={(deptName) => setSelectedDepartment(deptName)}
              onSelectDepartmentAndAsk={(deptName, sampleQuestion) => {
                void submitQuestion(sampleQuestion, deptName);
              }}
            />
          </div>
        </div>
      </main>

      <footer className="mt-16 border-t border-[#E5E5E0] bg-white">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6B6B65]">
          <p>인문대학 학사안내 데스크 · 전공 이수 및 졸업요건 상담 지원</p>
          <p>
            최종 학사 사정 및 학번별 교육과정은 소속 대학 학사포털 공지를 기준으로 합니다.
          </p>
        </div>
      </footer>

      <ApiKeySettingsModal
        isOpen={isSettingsOpen}
        noticeMessage={settingsNotice}
        apiKeyStatus={apiKeyStatus}
        onClose={() => {
          setIsSettingsOpen(false);
          setSettingsNotice(null);
        }}
        onStatusChange={(nextStatus) => {
          setApiKeyStatus(nextStatus);
          if (nextStatus === 'configured' || nextStatus === 'verified') {
            setErrorRequiresKey(false);
            setErrorMessage(null);
          }
        }}
      />
    </div>
  );
}
