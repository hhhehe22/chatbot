import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  ACADEMIC_CALENDAR,
  CREDIT_TRACKS,
  DEPARTMENTS,
} from '../data/humanitiesData.ts';

interface ReferenceSidebarProps {
  selectedDepartment: string;
  isBusy: boolean;
  onSelectDepartmentAndAsk: (departmentName: string, sampleQuestion: string) => void;
  onSelectDepartmentOnly: (departmentName: string) => void;
}

export function ReferenceSidebar({
  selectedDepartment,
  isBusy,
  onSelectDepartmentAndAsk,
  onSelectDepartmentOnly,
}: ReferenceSidebarProps) {
  const initialDept =
    DEPARTMENTS.find((d) => d.name === selectedDepartment && d.id !== 'all') ??
    DEPARTMENTS[1];
  const [activeDeptId, setActiveDeptId] = useState<string>(initialDept.id);

  const majorDepts = DEPARTMENTS.filter((d) => d.id !== 'all');
  const activeDept =
    majorDepts.find((d) => d.id === activeDeptId) ?? majorDepts[0];

  return (
    <aside className="space-y-8" aria-label="인문대학 학사 참고 자료">
      {/* 01. Department Quick Directory */}
      <section
        id="departments"
        className="scroll-mt-24 bg-white border border-[#E5E5E0] rounded-lg p-6"
      >
        <div className="pb-4 border-b border-[#ECECE7]">
          <p className="text-xs text-[#6B6B65]">전공별 요람 요약</p>
          <h2 className="mt-1 font-serif text-lg font-semibold text-[#171717]">
            인문대학 8개 학과 안내
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="인문대학 학과 선택"
          className="mt-4 grid grid-cols-2 gap-1.5"
        >
          {majorDepts.map((dept) => {
            const isSelected = dept.id === activeDept.id;
            return (
              <button
                key={dept.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveDeptId(dept.id);
                  onSelectDepartmentOnly(dept.name);
                }}
                className={`px-3 py-2 text-xs font-medium text-left rounded-md transition-colors duration-150 whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                  isSelected
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-[#F8F8F6] text-[#3F3F3B] hover:bg-[#EFEFEA]'
                }`}
              >
                {dept.name}
              </button>
            );
          })}
        </div>

        <dl className="mt-5 border-t border-[#ECECE7] text-sm">
          <div className="py-3 border-b border-[#ECECE7]">
            <dt className="text-xs text-[#6B6B65]">학과 코드 · 사무실</dt>
            <dd className="mt-0.5 text-[#171717] font-medium">
              <span className="font-mono text-xs text-[#1E3A8A] mr-2">{activeDept.code}</span>
              {activeDept.officeLocation}
            </dd>
          </div>
          <div className="py-3 border-b border-[#ECECE7]">
            <dt className="text-xs text-[#6B6B65]">세부 전공 영역</dt>
            <dd className="mt-0.5 text-[#262624]">{activeDept.coreTracks}</dd>
          </div>
          <div className="py-3 border-b border-[#ECECE7]">
            <dt className="text-xs text-[#6B6B65]">졸업 인증 방식</dt>
            <dd className="mt-0.5 text-[#262624]">{activeDept.graduationCert}</dd>
          </div>
        </dl>

        <button
          type="button"
          disabled={isBusy}
          onClick={() =>
            onSelectDepartmentAndAsk(activeDept.name, activeDept.sampleQuestion)
          }
          className="mt-4 w-full inline-flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium text-[#1E3A8A] bg-[#F8F8F6] hover:bg-[#EFEFEA] rounded-md transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
        >
          <span className="truncate">{activeDept.name} 대표 질문 바로 물어보기</span>
          <ArrowUpRight className="w-4 h-4 shrink-0" />
        </button>
      </section>

      {/* 02. Standard Graduation Credit Table */}
      <section
        id="credits"
        className="scroll-mt-24 bg-white border border-[#E5E5E0] rounded-lg p-6"
      >
        <div className="pb-4 border-b border-[#ECECE7]">
          <p className="text-xs text-[#6B6B65]">표준 학점 체계</p>
          <h2 className="mt-1 font-serif text-lg font-semibold text-[#171717]">
            졸업이수 학점 기준표
          </h2>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E5E0] text-xs font-medium text-[#6B6B65]">
                <th className="py-2.5 pr-2 font-medium">이수 유형</th>
                <th className="py-2.5 px-2 font-medium text-right">전공</th>
                <th className="py-2.5 pl-2 font-medium text-right">총 학점</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECECE7] text-sm">
              {CREDIT_TRACKS.map((track) => (
                <tr key={track.trackName}>
                  <td className="py-3 pr-2 align-top">
                    <div className="font-medium text-[#171717]">{track.trackName}</div>
                    <div className="text-xs text-[#6B6B65] mt-0.5">{track.note}</div>
                  </td>
                  <td className="py-3 px-2 text-right font-mono text-xs text-[#262624] tabular-nums whitespace-nowrap align-top">
                    {track.majorCredits}
                  </td>
                  <td className="py-3 pl-2 text-right font-mono text-xs font-medium text-[#1E3A8A] tabular-nums whitespace-nowrap align-top">
                    {track.totalCredits}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[#6B6B65]">
          교양 최소 이수 학점(30~36학점)과 학번별 핵심교양 영역 충족 여부는 학사포털 졸업자가진단에서 별도 확인하세요.
        </p>
      </section>

      {/* 03. Academic Calendar Milestones */}
      <section
        id="calendar"
        className="scroll-mt-24 bg-white border border-[#E5E5E0] rounded-lg p-6"
      >
        <div className="pb-4 border-b border-[#ECECE7]">
          <p className="text-xs text-[#6B6B65]">연간 학사 주요 일정</p>
          <h2 className="mt-1 font-serif text-lg font-semibold text-[#171717]">
            주요 학사일정 안내
          </h2>
        </div>

        <ol className="mt-2 divide-y divide-[#ECECE7]">
          {ACADEMIC_CALENDAR.map((item) => (
            <li key={item.title} className="py-3.5">
              <div className="font-mono text-xs text-[#1E3A8A] tabular-nums">
                {item.period}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-[#171717]">
                {item.title}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#6B6B65]">
                {item.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
}
