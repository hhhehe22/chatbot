import heroLibraryImage from '../assets/images/hero_humanities_library_1796913829981.jpg';
import type {
  AnswerCardItem,
  CalendarMilestone,
  CreditTrack,
  DepartmentInfo,
} from '../types/academic.ts';

export const HERO_LIBRARY_IMAGE = heroLibraryImage;

export const DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'all',
    name: '인문대학 전체',
    code: 'HUM-00',
    coreTracks: '전공기초 · 인문핵심교양 · 융합전공',
    graduationCert: '학과별 졸업논문 또는 외국어·자격 인증',
    officeLocation: '인문관 1층 행정실 (학사지원팀)',
    sampleQuestion: '인문대학 단일전공과 복수전공의 최소 졸업이수 학점 차이를 알려주세요.',
  },
  {
    id: 'korean',
    name: '국어국문학과',
    code: 'KOR-10',
    coreTracks: '국어학 · 고전문학 · 현대문학',
    graduationCert: '졸업논문 또는 창작작품 제출 (대체시험 가능)',
    officeLocation: '인문관 204호 국어국문학과 사무실',
    sampleQuestion: '국어국문학과 전공필수 과목 구성과 졸업논문 제출 일정을 알려주세요.',
  },
  {
    id: 'english',
    name: '영어영문학과',
    code: 'ENG-11',
    coreTracks: '영어학 · 영미문학 · 번역 및 실무영어',
    graduationCert: '공인영어성적 인증 또는 영문 졸업논문',
    officeLocation: '인문관 302호 영어영문학과 사무실',
    sampleQuestion: '영어영문학과 원어강의 필수 이수 기준과 공인영어 졸업인증 기준은 어떻게 되나요?',
  },
  {
    id: 'history',
    name: '사학과',
    code: 'HIS-12',
    coreTracks: '한국사 · 동양사 · 서양사',
    graduationCert: '졸업논문 필수 · 정기 학술답사 2회 이상 참여',
    officeLocation: '인문관 215호 사학과 사무실',
    sampleQuestion: '사학과 정기 학술답사 인정 기준과 한국사·동양사·서양사 균형 이수 규정을 알려주세요.',
  },
  {
    id: 'philosophy',
    name: '철학과',
    code: 'PHI-13',
    coreTracks: '동양철학 · 서양철학 · 윤리학 및 논리학',
    graduationCert: '철학 졸업논문 또는 종합시험 통과',
    officeLocation: '인문관 318호 철학과 사무실',
    sampleQuestion: '철학과 전공기초 필수 과목과 동·서양철학 영역별 최소 이수 기준을 알려주세요.',
  },
  {
    id: 'chinese',
    name: '중어중문학과',
    code: 'CHN-14',
    coreTracks: '중국어학 · 중국문학 · 중화지역문화',
    graduationCert: 'HSK 5~6급 이상 인증 또는 졸업논문',
    officeLocation: '인문관 405호 중어중문학과 사무실',
    sampleQuestion: '중어중문학과 HSK 졸업인증 대체 기준과 교환학생 학점인정 절차를 알려주세요.',
  },
  {
    id: 'german',
    name: '독어독문학과',
    code: 'GER-15',
    coreTracks: '독일어학 · 독일문학 · 유럽문화비교',
    graduationCert: 'Goethe-Zertifikat B1/B2 인증 또는 졸업논문',
    officeLocation: '인문관 412호 독어독문학과 사무실',
    sampleQuestion: '독어독문학과 복수전공 이수 시 필요한 최소 학점과 어학 인증 요건이 궁금합니다.',
  },
  {
    id: 'french',
    name: '불어불문학과',
    code: 'FRE-16',
    coreTracks: '프랑스어학 · 프랑스문학 · 프랑스문화예술',
    graduationCert: 'DELF B1/B2 인증 또는 졸업논문',
    officeLocation: '인문관 418호 불어불문학과 사무실',
    sampleQuestion: '불어불문학과 DELF 졸업인증 기준과 전공선택 인정 범위가 궁금합니다.',
  },
  {
    id: 'linguistics',
    name: '언어학과',
    code: 'LIN-17',
    coreTracks: '이론언어학 · 전산언어학 · 응용언어학',
    graduationCert: '연구보고서(졸업논문) 또는 학술발표 대체',
    officeLocation: '인문관 325호 언어학과 사무실',
    sampleQuestion: '언어학과에서 전산언어학·AI 연계전공을 병행할 때 학점 중복 인정이 가능한가요?',
  },
];

export const QUICK_QUESTIONS: { label: string; question: string; department: string }[] = [
  {
    label: '복수전공 이수 학점',
    question: '인문대학에서 타 단과대 학과를 복수전공할 때 주전공과 복수전공 최소 이수 학점은 몇 학점인가요?',
    department: '인문대학 전체',
  },
  {
    label: '졸업논문·어학인증',
    question: '인문대학 졸업논문 제출 시기와 외국어 성적 대체 인증 절차를 알려주세요.',
    department: '인문대학 전체',
  },
  {
    label: '교직이수 선발 기준',
    question: '인문대학 학과에서 교직이수를 신청하려면 언제, 어떤 성적과 조건을 충족해야 하나요?',
    department: '국어국문학과',
  },
  {
    label: '재수강 및 학점 포기',
    question: '전공 과목 성적이 C+ 이하일 때 재수강 가능 기준과 최대 취득 가능 등급을 알려주세요.',
    department: '인문대학 전체',
  },
];

export const CREDIT_TRACKS: CreditTrack[] = [
  {
    trackName: '단일전공 (심화)',
    majorCredits: '60~66학점',
    generalCredits: '30~36학점',
    totalCredits: '130학점',
    note: '전공필수 15~18학점 포함',
  },
  {
    trackName: '복수전공 (주+복수)',
    majorCredits: '각 36~42학점',
    generalCredits: '30~36학점',
    totalCredits: '130학점',
    note: '전공 간 중복 인정 최대 6~9학점',
  },
  {
    trackName: '부전공 병행',
    majorCredits: '주 54 / 부 21',
    generalCredits: '30~36학점',
    totalCredits: '130학점',
    note: '부전공 필수 과목 별도 확인',
  },
];

export const ACADEMIC_CALENDAR: CalendarMilestone[] = [
  {
    period: '02.10 – 02.14',
    title: '1학기 본 수강신청',
    detail: '학년별 순차 신청 및 인문대 전공 우선 배정 기간',
  },
  {
    period: '03.03 – 03.07',
    title: '수강신청 확인 및 정정',
    detail: '개강 첫 주 폐강 과목 대체 및 여석 정정',
  },
  {
    period: '04.28 – 05.02',
    title: '복수·부전공 및 연계전공 신청',
    detail: '2학기 이수 예정자 대상 학사포털 온라인 접수',
  },
  {
    period: '05.12 – 05.23',
    title: '졸업논문 계획서 및 인증서 제출',
    detail: '해당 학기 졸업예정자 소속 학과사무실 제출',
  },
  {
    period: '06.23 – 07.11',
    title: '하계 계절학기 수업',
    detail: '최대 6학점 이내 전공선택·교양 보충 이수',
  },
];

export const INITIAL_SAMPLE_CARD: AnswerCardItem = {
  id: 'sample-welcome-guide',
  question: '인문대학 졸업에 필요한 기본 이수 학점과 확인 절차를 알려주세요.',
  department: '인문대학 전체',
  title: '인문대학 표준 졸업요건 및 이수 학점 안내',
  category: '졸업요건',
  summary:
    '인문대학 학사학위 취득을 위해서는 일반적으로 총 130학점 이상을 이수하고, 선택한 전공 유형(단일·복수·부전공)별 전공 학점과 졸업인증 요건을 모두 충족해야 합니다.',
  details:
    '단일(심화)전공 이수자는 주전공 60~66학점 이상을 이수해야 하며, 타 전공과 복수전공을 병행할 경우 주전공과 복수전공에서 각각 36~42학점 이상을 채워야 합니다. 모든 전공 유형에서 기초교양 및 핵심교양 영역별 필수 학점을 빠짐없이 이수하는 것이 중요합니다.\n\n학점 외에도 학과별로 지정된 졸업논문, 졸업시험, 또는 공인외국어 성적(TOEIC, HSK, DELF 등) 인증을 졸업 예정 학기 기한 내에 통과해야 최종 졸업 사정에 합격할 수 있습니다. 매 학기 수강신청 전 학사포털의 졸업자가진단 메뉴에서 부족 영역을 점검하시기 바랍니다.',
  keyPoints: [
    { label: '총 졸업이수 학점', value: '130학점 이상 (평점평균 2.00 이상)' },
    { label: '전공 최소 학점', value: '단일 60~66학점 / 복수 각 36~42학점' },
    { label: '졸업 인증 요건', value: '학과별 졸업논문·시험 또는 어학인증' },
    { label: '자가진단 경로', value: '학사포털 > 성적·졸업 > 졸업자가진단' },
  ],
  officeContact: '인문대학 행정실 학사지원팀 / 소속 학과사무실',
  caution:
    '입학년도(학번)별 교육과정 개편에 따라 전공필수 과목과 학점 기준이 일부 다를 수 있으므로 소속 학과의 학번별 요람을 반드시 함께 확인해 주세요.',
  followUpQuestions: [
    '복수전공과 주전공 사이에 중복 인정되는 학점은 최대 몇 학점인가요?',
    '졸업논문 대신 공인어학성적으로 대체할 수 있는 학과별 기준이 궁금합니다.',
  ],
  createdAt: '기본 안내',
  saved: false,
  isSample: true,
};

export function createPracticeSampleCards(params: {
  question: string;
  department: string;
  referenceExcerpt?: string;
  createdAt: string;
}): [AnswerCardItem, AnswerCardItem] {
  const { question, department, referenceExcerpt, createdAt } = params;
  const nowId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const hasRef = Boolean(referenceExcerpt && referenceExcerpt.trim().length > 0);

  const normalCard: AnswerCardItem = {
    id: `practice-normal-${nowId}`,
    question,
    department,
    title: `${department} 복수전공 이수 학점 및 졸업요건 안내 (연습 예시)`,
    category: '복수·부전공',
    summary:
      '인문대학 소속 학생이 타 전공을 복수전공할 경우, 주전공과 복수전공에서 각각 36~42학점 이상을 이수하고 총 졸업학점 130학점과 학과별 졸업인증을 충족해야 합니다.',
    details:
      '복수전공은 일반적으로 2학년 1학기(3학기) 이상 등록 예정자부터 매 학기 정해진 신청 기간(4월 말~5월 초, 10월 말~11월 초)에 학사포털에서 온라인으로 신청할 수 있습니다. 승인 이후에는 주전공의 심화 학점 부담이 완화되는 대신 두 전공의 전공필수 과목을 모두 이수해야 합니다.\n\n졸업 사정 시에는 두 전공 각각의 최소 전공학점 충족 여부와 함께 소속 학과에서 정한 졸업논문·졸업시험 또는 공인외국어 성적 인증 제출 여부를 모두 확인합니다. 학번별 교육과정 개편에 따라 중복 인정 학점 상한(보통 6~9학점)이 달라질 수 있으니 수강신청 전 학사포털의 졸업자가진단에서 잔여 학점을 점검하세요.',
    keyPoints: [
      { label: '주전공·복수전공 학점', value: '각 36~42학점 이상 (총 130학점)' },
      { label: '복수전공 신청 시기', value: '매 학기 중반 (4~5월 / 10~11월)' },
      { label: '전공 간 중복 인정', value: '최대 6~9학점 범위 내 (학번별 상이)' },
      { label: '확인 경로', value: '학사포털 > 학적·졸업 > 졸업자가진단' },
    ],
    officeContact: `${department} 학과사무실 / 인문대학 행정실 학사지원팀`,
    caution:
      '연습 모드에서 생성된 샘플 답변입니다. 실제 학사 적용 전에는 반드시 본인 입학년도 학사요람과 학과 공지를 확인해 주세요.',
    followUpQuestions: [
      '복수전공을 중도에 포기하면 이미 들은 학점은 어떻게 인정되나요?',
      '졸업논문 제출 기한과 외국어 성적 대체 기준을 알려주세요.',
    ],
    usedReference: hasRef,
    referenceExcerpt: hasRef ? referenceExcerpt : undefined,
    createdAt,
    saved: false,
    isSample: true,
    practiceType: 'normal',
  };

  const refusalCard: AnswerCardItem = {
    id: `practice-refusal-${nowId}`,
    question:
      '자료 밖 질문 예시: 이번 학기 기숙사 식단표와 특정 교수님 개인 휴대전화 번호, 내 장학금 탈락 사유를 알려주세요.',
    department,
    title: '제공된 학사 안내 범위를 벗어난 질문입니다 (거절 안내 예시)',
    category: '자료 밖 질문',
    summary:
      '질문하신 기숙사 식단표, 교원 개인 연락처, 개인별 장학금 심사 결과는 인문대학 전공 학사요람 및 제공된 참고 자료에 포함되어 있지 않아 답변할 수 없습니다.',
    details:
      '인문대학 학사안내 챗봇은 전공 교육과정, 졸업이수 학점, 복수·부전공, 수강신청 및 학사일정 등 공개된 학사 규정과 사용자가 첨부한 참고 원문 범위 내에서만 안내합니다. 자료에 없는 수치나 일정, 개인정보·개별 심사 결과는 추측하거나 지어내지 않도록 제한되어 있습니다.\n\n기숙사 생활·식단 안내는 생활관 홈페이지를, 개별 장학금 심사 결과는 학생지원팀(장학팀) 및 학사포털 개인 조회 메뉴를 이용해 주세요. 교수님 면담이 필요한 경우에는 학과 홈페이지에 공개된 공식 연구실 이메일을 통해 문의하시기 바랍니다.',
    keyPoints: [
      { label: '응답 판정', value: '안내 불가 (제공 자료·학사 범위 밖 질문)' },
      { label: '안전 원칙', value: '자료에 없는 사실·연락처·개인정보 추측 금지' },
      { label: '기숙사·장학 문의', value: '생활관 홈페이지 / 학생지원처 장학팀' },
      { label: '교원 공식 문의', value: '소속 학과 홈페이지 공개 이메일 및 사무실' },
    ],
    officeContact: '학생지원처 장학팀 / 생활관 행정실 / 소속 학과사무실',
    caution:
      '연습 모드에서 자료 밖 질문을 어떻게 거절·안내하는지 확인하기 위해 함께 표시된 샘플 카드입니다.',
    followUpQuestions: [
      '인문대학 성적 우수 장학금의 기본 평점 및 이수 학점 기준을 알려주세요.',
      '전공필수 과목 수강신청 정정 기간과 절차가 궁금합니다.',
    ],
    usedReference: hasRef,
    referenceExcerpt: hasRef ? referenceExcerpt : undefined,
    createdAt,
    saved: false,
    isSample: true,
    practiceType: 'refusal',
  };

  return [normalCard, refusalCard];
}
