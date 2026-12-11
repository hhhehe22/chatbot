export type ApiKeyStatus = 'none' | 'configured' | 'verified';

export interface AcademicKeyPoint {
  label: string;
  value: string;
}

export interface AcademicAnswerPayload {
  title: string;
  category: string;
  summary: string;
  details: string;
  keyPoints: AcademicKeyPoint[];
  officeContact: string;
  caution: string;
  followUpQuestions: string[];
  usedReference?: boolean;
  isTruncated?: boolean;
}

export interface AnswerCardItem extends AcademicAnswerPayload {
  id: string;
  question: string;
  department: string;
  referenceExcerpt?: string;
  createdAt: string;
  saved: boolean;
  isSample?: boolean;
  practiceType?: 'normal' | 'refusal';
}

export interface DepartmentInfo {
  id: string;
  name: string;
  code: string;
  coreTracks: string;
  graduationCert: string;
  officeLocation: string;
  sampleQuestion: string;
}

export interface CreditTrack {
  trackName: string;
  majorCredits: string;
  generalCredits: string;
  totalCredits: string;
  note: string;
}

export interface CalendarMilestone {
  period: string;
  title: string;
  detail: string;
}
