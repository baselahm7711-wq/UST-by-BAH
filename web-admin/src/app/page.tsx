'use client';

import React, { useEffect, useState } from 'react';

type Lang = 'ar' | 'en';

const INITIAL_ACADEMIC_YEAR = {
  name: '2023-2024',
  startDate: '',
  endDate: '',
  semesters: [
    { id: 1, nameAr: 'الفصل الدراسي الأول', nameEn: 'First Semester', startDate: '', endDate: '' },
    { id: 2, nameAr: 'الفصل الدراسي الثاني', nameEn: 'Second Semester', startDate: '', endDate: '' },
  ],
};

const INITIAL_COLLEGE = {
  code: 'CMHS',
  nameAr: 'كلية الطب والعلوم الصحية',
  nameEn: 'College of Medicine and Health Sciences',
  departments: [
    { code: 'MED', nameAr: 'الطب البشري', nameEn: 'Human Medicine' },
    { code: 'PHARM', nameAr: 'الصيدلة', nameEn: 'Pharmacy' },
    { code: 'MLS', nameAr: 'المختبرات الطبية', nameEn: 'Medical Laboratories' },
    { code: 'NURS', nameAr: 'التمريض', nameEn: 'Nursing' },
    { code: 'DENT', nameAr: 'طب وجراحة الأسنان', nameEn: 'Dental Medicine and Surgery' },
    { code: 'HS', nameAr: 'العلوم الصحية', nameEn: 'Health Sciences' },
  ],
  levelsCount: 5,
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [yearData, setYearData] = useState(INITIAL_ACADEMIC_YEAR);
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  const formatDate = (val: string) => (val ? val : isAr ? 'غير محدد' : 'Unset');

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
              {isAr ? `السنة الأكاديمية: ${yearData.name}` : `Academic Year: ${yearData.name}`}
            </h2>
            <span className="text-xs bg-teal-50 text-[#0F2C59] border border-teal-200 px-3 py-1 rounded-full">
              {isAr
                ? `البداية: ${formatDate(yearData.startDate)} | النهاية: ${formatDate(yearData.endDate)}`
                : `Start: ${formatDate(yearData.startDate)} | End: ${formatDate(yearData.endDate)}`}
            </span>
          </div>

          <form onSubmit={handleSaveDates} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isAr ? 'تاريخ بداية السنة (اختياري)' : 'Year Start Date (Optional)'}
              </label>
              <input
                type="date"
                value={yearData.startDate}
                onChange={(e) => setYearData({ ...yearData, startDate: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isAr ? 'تاريخ نهاية السنة (اختياري)' : 'Year End Date (Optional)'}
              </label>
              <input
                type="date"
                value={yearData.endDate}
                onChange={(e) => setYearData({ ...yearData, endDate: e.target.value })}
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
            {yearData.semesters.map((sem, idx) => (
              <div key={sem.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-[#0F2C59] text-sm">
                  {isAr ? sem.nameAr : sem.nameEn}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={sem.startDate}
                    onChange={(e) => {
                      const next = [...yearData.semesters];
                      next[idx] = { ...next[idx], startDate: e.target.value };
                      setYearData({ ...yearData, semesters: next });
                    }}
                    className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                  <input
                    type="date"
                    value={sem.endDate}
                    onChange={(e) => {
                      const next = [...yearData.semesters];
                      next[idx] = { ...next[idx], endDate: e.target.value };
                      setYearData({ ...yearData, semesters: next });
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

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#0F2C59] mb-1">
            {isAr ? INITIAL_COLLEGE.nameAr : INITIAL_COLLEGE.nameEn}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            {isAr
              ? '6 أقسام × 5 مستويات لكل قسم (بدون بيانات طلاب أو دكاترة أو مقررات افتراضية)'
              : '6 Departments × 5 Levels per department (no pre-populated students, doctors, or courses)'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {INITIAL_COLLEGE.departments.map((dept) => (
              <div key={dept.code} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <div className="font-bold text-[#0F2C59] text-sm mb-2">
                  {isAr ? dept.nameAr : dept.nameEn} ({dept.code})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: INITIAL_COLLEGE.levelsCount }, (_, i) => i + 1).map((lvl) => (
                    <span
                      key={lvl}
                      className="text-xs bg-white text-[#0F2C59] border border-[#00A896]/50 px-2.5 py-1 rounded-md"
                    >
                      {isAr ? `المستوى ${lvl}` : `Level ${lvl}`}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
