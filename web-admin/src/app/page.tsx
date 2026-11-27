'use client';

import React, { useEffect, useState } from 'react';
import { INITIAL_UST_CONFIG, AcademicYearConfig } from '../data/cmhsStructure';

type Lang = 'ar' | 'en';

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [config, setConfig] = useState<AcademicYearConfig>(INITIAL_UST_CONFIG);
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(INITIAL_UST_CONFIG.departments[0].code);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  const formatDate = (val: string) => (val ? val : isAr ? 'غير محدد' : 'Unset');

  const activeDept =
    config.departments.find((d) => d.code === selectedDeptCode) || config.departments[0];

  const handleSaveDates = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(
      isAr
        ? 'تم تحديث تواريخ السنة الأكاديمية والفصول في الجلسة الحالية.'
        : 'Academic year and semester dates updated in current session.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-[#0F2C59] text-white px-6 py-4 border-b-4 border-[#00A896] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-wide">UST by BAH</h1>
          <p className="text-xs text-teal-200">
            {isAr
              ? 'جامعة العلوم والتكنولوجيا UST – فرع مأرب، اليمن'
              : 'University of Science & Technology UST – Marib Branch, Yemen'}
          </p>
        </div>
        <button
          onClick={() => setLang(isAr ? 'en' : 'ar')}
          className="bg-[#00A896] hover:opacity-95 text-white px-4 py-2 rounded-lg text-xs font-bold"
        >
          {isAr ? 'English (LTR)' : 'العربية (RTL)'}
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-6">
        {statusMsg && (
          <div className="bg-teal-50 border border-[#00A896] text-[#0F2C59] px-4 py-3 rounded-xl text-sm font-semibold">
            {statusMsg}
          </div>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-[#0F2C59]">
              {isAr
                ? `السنة الأكاديمية: ${config.academicYear}`
                : `Academic Year: ${config.academicYear}`}
            </h2>
            <span className="text-xs bg-teal-50 text-[#0F2C59] border border-teal-200 px-3 py-1 rounded-full">
              {isAr
                ? `البداية: ${formatDate(config.startDate)} | النهاية: ${formatDate(config.endDate)}`
                : `Start: ${formatDate(config.startDate)} | End: ${formatDate(config.endDate)}`}
            </span>
          </div>

          <form onSubmit={handleSaveDates} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isAr ? 'تاريخ بداية السنة (اختياري)' : 'Year Start Date (Optional)'}
              </label>
              <input
                type="date"
                value={config.startDate}
                onChange={(e) => setConfig({ ...config, startDate: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isAr ? 'تاريخ نهاية السنة (اختياري)' : 'Year End Date (Optional)'}
              </label>
              <input
                type="date"
                value={config.endDate}
                onChange={(e) => setConfig({ ...config, endDate: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-[#0F2C59] hover:bg-[#00A896] text-white font-bold py-2.5 px-4 rounded-lg text-sm transition"
              >
                {isAr ? 'حفظ التواريخ' : 'Save Dates'}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.semesters.map((sem, idx) => (
              <div key={sem.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-[#0F2C59] text-sm">
                  {isAr ? sem.nameAr : sem.nameEn}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={sem.startDate}
                    onChange={(e) => {
                      const next = [...config.semesters];
                      next[idx] = { ...next[idx], startDate: e.target.value };
                      setConfig({ ...config, semesters: next });
                    }}
                    className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                  <input
                    type="date"
                    value={sem.endDate}
                    onChange={(e) => {
                      const next = [...config.semesters];
                      next[idx] = { ...next[idx], endDate: e.target.value };
                      setConfig({ ...config, semesters: next });
                    }}
                    className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  {formatDate(sem.startDate)} → {formatDate(sem.endDate)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F2C59]">
              {isAr ? config.collegeNameAr : config.collegeNameEn} ({config.collegeCode})
            </h2>
            <p className="text-xs text-slate-500">
              {isAr
                ? '6 أقسام × 5 مستويات لكل قسم — اختر قسماً ومستوى لاستعراض الهيكل'
                : '6 Departments × 5 Levels per department — Select a department and level to inspect structure'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {config.departments.map((dept) => {
              const isSelected = dept.code === activeDept.code;
              return (
                <div
                  key={dept.code}
                  onClick={() => setSelectedDeptCode(dept.code)}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? 'border-[#00A896] bg-teal-50/40'
                      : 'border-slate-200 bg-slate-50 hover:border-[#0F2C59]/50'
                  }`}
                >
                  <div className="font-bold text-[#0F2C59] text-sm mb-2">
                    {isAr ? dept.nameAr : dept.nameEn} ({dept.code})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dept.levels.map((lvl) => {
                      const activeLvl = isSelected && selectedLevel === lvl;
                      return (
                        <button
                          type="button"
                          key={lvl}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDeptCode(dept.code);
                            setSelectedLevel(lvl);
                          }}
                          className={`text-xs px-2.5 py-1 rounded-md border ${
                            activeLvl
                              ? 'bg-[#0F2C59] text-white border-[#0F2C59] font-bold'
                              : 'bg-white text-[#0F2C59] border-[#00A896]/50'
                          }`}
                        >
                          {isAr ? `المستوى ${lvl}` : `Level ${lvl}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700">
            <span className="font-bold text-[#0F2C59]">
              {isAr ? 'النطاق المحدد حاليًا: ' : 'Currently Selected Scope: '}
            </span>
            {isAr
              ? `${activeDept.nameAr} (${activeDept.code}) — المستوى ${selectedLevel} | السنة ${config.academicYear}`
              : `${activeDept.nameEn} (${activeDept.code}) — Level ${selectedLevel} | Year ${config.academicYear}`}
          </div>
        </section>
      </main>
    </div>
  );
}
