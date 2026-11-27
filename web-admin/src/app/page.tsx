'use client';

import React, { useEffect, useState } from 'react';
import { INITIAL_UST_CONFIG, AcademicYearConfig } from '../data/cmhsStructure';
import {
  ScopeEntries,
  PersistedState,
  exportAsJson,
  exportAsCsv,
  exportAsExcel,
  exportAsWord,
  exportAsPdf,
  importFromUploadedFile,
} from '../utils/fileIO';

type Lang = 'ar' | 'en';
type EntryCategory = 'courses' | 'faculty' | 'students';

const STORAGE_KEY = 'ust_by_bah_state_v1';

const EMPTY_SCOPE: ScopeEntries = {
  courses: [],
  faculty: [],
  students: [],
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [config, setConfig] = useState<AcademicYearConfig>(INITIAL_UST_CONFIG);
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(INITIAL_UST_CONFIG.departments[0].code);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number>(1);
  const [category, setCategory] = useState<EntryCategory>('courses');
  const [entryInput, setEntryInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scopeStore, setScopeStore] = useState<Record<string, ScopeEntries>>({});
  const [jsonTransfer, setJsonTransfer] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
    } catch {
      // Ignore malformed storage data
    }
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = { config, scopeStore };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, scopeStore]);

  const formatDate = (val: string) => (val ? val : isAr ? 'غير محدد' : 'Unset');

  const activeDept =
    config.departments.find((d) => d.code === selectedDeptCode) || config.departments[0];

  const scopeKey = `${config.academicYear}__S${selectedSemesterId}__${activeDept.code}__L${selectedLevel}`;
  const currentScope: ScopeEntries = scopeStore[scopeKey] || EMPTY_SCOPE;
  const fullState: PersistedState = { config, scopeStore };
  const exportBaseName = `ust-by-bah-${config.academicYear}`;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const totals = Object.values(scopeStore).reduce(
    (acc, entry) => {
      acc.courses += entry.courses?.length || 0;
      acc.faculty += entry.faculty?.length || 0;
      acc.students += entry.students?.length || 0;
      return acc;
    },
    { courses: 0, faculty: 0, students: 0 }
  );

  const handleSaveDates = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(
      isAr
        ? 'تم حفظ تواريخ السنة الأكاديمية والفصول محلياً.'
        : 'Academic year and semester dates saved locally.'
    );
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = entryInput.trim();
    if (!trimmed) return;

    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [category]: [...existing[category], trimmed],
        },
      };
    });

    setEntryInput('');
    setStatusMsg(
      isAr
        ? 'تمت إضافة العنصر وحفظه محلياً في المتصفح.'
        : 'Entry added and saved locally in browser storage.'
    );
  };

  const handleRemoveEntry = (cat: EntryCategory, index: number) => {
    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [cat]: existing[cat].filter((_, idx) => idx !== index),
        },
      };
    });
  };

  const handleExportJson = () => {
    setJsonTransfer(JSON.stringify(fullState, null, 2));
    exportAsJson(fullState, exportBaseName);
    setStatusMsg(isAr ? 'تم تصدير ملف JSON.' : 'JSON file exported.');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonTransfer) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
      setStatusMsg(
        isAr
          ? 'تم استيراد بيانات JSON وتحديث النظام بنجاح.'
          : 'JSON data imported and state updated successfully.'
      );
    } catch {
      setStatusMsg(
        isAr
          ? 'صيغة JSON غير صالحة، يرجى التحقق من النص.'
          : 'Invalid JSON format, please check your input.'
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importFromUploadedFile(file, fullState, scopeKey);
      setConfig(imported.config);
      setScopeStore(imported.scopeStore);
      setStatusMsg(
        isAr
          ? `تم استيراد الملف (${file.name}) بنجاح.`
          : `Imported file (${file.name}) successfully.`
      );
    } catch {
      setStatusMsg(
        isAr
          ? `تعذر قراءة الملف (${file.name}).`
          : `Failed to read file (${file.name}).`
      );
    } finally {
      e.target.value = '';
    }
  };

  const categoryLabel = (cat: EntryCategory) => {
    if (cat === 'courses') return isAr ? 'المقررات' : 'Courses';
    if (cat === 'faculty') return isAr ? 'أعضاء هيئة التدريس' : 'Faculty';
    return isAr ? 'الطلاب' : 'Students';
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

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي المقررات (كل النطاقات)' : 'Total Courses (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.courses}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي أعضاء هيئة التدريس' : 'Total Faculty (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#00A896] mt-1">{totals.faculty}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي الطلاب (كل النطاقات)' : 'Total Students (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.students}</div>
          </div>
        </section>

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
              <div
                key={sem.id}
                onClick={() => setSelectedSemesterId(sem.id)}
                className={`p-4 rounded-xl border cursor-pointer space-y-3 transition ${
                  selectedSemesterId === sem.id
                    ? 'bg-teal-50/40 border-[#00A896]'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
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
                ? '6 أقسام × 5 مستويات لكل قسم — اختر قسماً ومستوى لاستعراض الهيكل وإدخال البيانات'
                : '6 Departments × 5 Levels per department — Select a department and level to manage scope data'}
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
              ? `${activeDept.nameAr} (${activeDept.code}) — المستوى ${selectedLevel} — الفصل ${selectedSemesterId} | السنة ${config.academicYear}`
              : `${activeDept.nameEn} (${activeDept.code}) — Level ${selectedLevel} — Semester ${selectedSemesterId} | Year ${config.academicYear}`}
          </div>

          <form onSubmit={handleAddEntry} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EntryCategory)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="courses">{categoryLabel('courses')}</option>
              <option value="faculty">{categoryLabel('faculty')}</option>
              <option value="students">{categoryLabel('students')}</option>
            </select>
            <input
              type="text"
              value={entryInput}
              onChange={(e) => setEntryInput(e.target.value)}
              placeholder={
                isAr
                  ? 'أدخل اسم المقرر أو الدكتور أو الطالب...'
                  : 'Enter course, faculty member, or student name...'
              }
              className="md:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="bg-[#00A896] hover:bg-[#0F2C59] text-white font-bold py-2 px-4 rounded-lg text-sm transition"
            >
              {isAr ? 'إضافة للنطاق' : 'Add to Scope'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث داخل قوائم المقررات والدكاترة والطلاب...'
                  : 'Search inside courses, faculty, and students lists...'
              }
              className="flex-1 min-w-[220px] border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold"
              >
                {isAr ? 'مسح البحث' : 'Clear Search'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {(['courses', 'faculty', 'students'] as EntryCategory[]).map((cat) => {
              const indexedItems = currentScope[cat]
                .map((item, idx) => ({ item, idx }))
                .filter(({ item }) =>
                  normalizedQuery ? item.toLowerCase().includes(normalizedQuery) : true
                );

              return (
                <div key={cat} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="font-bold text-[#0F2C59] text-sm mb-2">
                    {categoryLabel(cat)} ({indexedItems.length} / {currentScope[cat
cd ~/UST-by-BAH/web-admin && cat << 'EOF' > src/app/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { INITIAL_UST_CONFIG, AcademicYearConfig } from '../data/cmhsStructure';
import {
  ScopeEntries,
  PersistedState,
  exportAsJson,
  exportAsCsv,
  exportAsExcel,
  exportAsWord,
  exportAsPdf,
  importFromUploadedFile,
} from '../utils/fileIO';

type Lang = 'ar' | 'en';
type EntryCategory = 'courses' | 'faculty' | 'students';

const STORAGE_KEY = 'ust_by_bah_state_v1';

const EMPTY_SCOPE: ScopeEntries = {
  courses: [],
  faculty: [],
  students: [],
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [config, setConfig] = useState<AcademicYearConfig>(INITIAL_UST_CONFIG);
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(INITIAL_UST_CONFIG.departments[0].code);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number>(1);
  const [category, setCategory] = useState<EntryCategory>('courses');
  const [entryInput, setEntryInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scopeStore, setScopeStore] = useState<Record<string, ScopeEntries>>({});
  const [jsonTransfer, setJsonTransfer] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
    } catch {
      // Ignore malformed storage data
    }
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = { config, scopeStore };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, scopeStore]);

  const formatDate = (val: string) => (val ? val : isAr ? 'غير محدد' : 'Unset');

  const activeDept =
    config.departments.find((d) => d.code === selectedDeptCode) || config.departments[0];

  const scopeKey = `${config.academicYear}__S${selectedSemesterId}__${activeDept.code}__L${selectedLevel}`;
  const currentScope: ScopeEntries = scopeStore[scopeKey] || EMPTY_SCOPE;
  const fullState: PersistedState = { config, scopeStore };
  const exportBaseName = `ust-by-bah-${config.academicYear}`;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const totals = Object.values(scopeStore).reduce(
    (acc, entry) => {
      acc.courses += entry.courses?.length || 0;
      acc.faculty += entry.faculty?.length || 0;
      acc.students += entry.students?.length || 0;
      return acc;
    },
    { courses: 0, faculty: 0, students: 0 }
  );

  const handleSaveDates = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(
      isAr
        ? 'تم حفظ تواريخ السنة الأكاديمية والفصول محلياً.'
        : 'Academic year and semester dates saved locally.'
    );
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = entryInput.trim();
    if (!trimmed) return;

    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [category]: [...existing[category], trimmed],
        },
      };
    });

    setEntryInput('');
    setStatusMsg(
      isAr
        ? 'تمت إضافة العنصر وحفظه محلياً في المتصفح.'
        : 'Entry added and saved locally in browser storage.'
    );
  };

  const handleRemoveEntry = (cat: EntryCategory, index: number) => {
    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [cat]: existing[cat].filter((_, idx) => idx !== index),
        },
      };
    });
  };

  const handleExportJson = () => {
    setJsonTransfer(JSON.stringify(fullState, null, 2));
    exportAsJson(fullState, exportBaseName);
    setStatusMsg(isAr ? 'تم تصدير ملف JSON.' : 'JSON file exported.');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonTransfer) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
      setStatusMsg(
        isAr
          ? 'تم استيراد بيانات JSON وتحديث النظام بنجاح.'
          : 'JSON data imported and state updated successfully.'
      );
    } catch {
      setStatusMsg(
        isAr
          ? 'صيغة JSON غير صالحة، يرجى التحقق من النص.'
          : 'Invalid JSON format, please check your input.'
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importFromUploadedFile(file, fullState, scopeKey);
      setConfig(imported.config);
      setScopeStore(imported.scopeStore);
      setStatusMsg(
        isAr
          ? `تم استيراد الملف (${file.name}) بنجاح.`
          : `Imported file (${file.name}) successfully.`
      );
    } catch {
      setStatusMsg(
        isAr
          ? `تعذر قراءة الملف (${file.name}).`
          : `Failed to read file (${file.name}).`
      );
    } finally {
      e.target.value = '';
    }
  };

  const categoryLabel = (cat: EntryCategory) => {
    if (cat === 'courses') return isAr ? 'المقررات' : 'Courses';
    if (cat === 'faculty') return isAr ? 'أعضاء هيئة التدريس' : 'Faculty';
    return isAr ? 'الطلاب' : 'Students';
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

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي المقررات (كل النطاقات)' : 'Total Courses (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.courses}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي أعضاء هيئة التدريس' : 'Total Faculty (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#00A896] mt-1">{totals.faculty}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي الطلاب (كل النطاقات)' : 'Total Students (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.students}</div>
          </div>
        </section>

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
              <div
                key={sem.id}
                onClick={() => setSelectedSemesterId(sem.id)}
                className={`p-4 rounded-xl border cursor-pointer space-y-3 transition ${
                  selectedSemesterId === sem.id
                    ? 'bg-teal-50/40 border-[#00A896]'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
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
                ? '6 أقسام × 5 مستويات لكل قسم — اختر قسماً ومستوى لاستعراض الهيكل وإدخال البيانات'
                : '6 Departments × 5 Levels per department — Select a department and level to manage scope data'}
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
              ? `${activeDept.nameAr} (${activeDept.code}) — المستوى ${selectedLevel} — الفصل ${selectedSemesterId} | السنة ${config.academicYear}`
              : `${activeDept.nameEn} (${activeDept.code}) — Level ${selectedLevel} — Semester ${selectedSemesterId} | Year ${config.academicYear}`}
          </div>

          <form onSubmit={handleAddEntry} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EntryCategory)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="courses">{categoryLabel('courses')}</option>
              <option value="faculty">{categoryLabel('faculty')}</option>
              <option value="students">{categoryLabel('students')}</option>
            </select>
            <input
              type="text"
              value={entryInput}
              onChange={(e) => setEntryInput(e.target.value)}
              placeholder={
                isAr
                  ? 'أدخل اسم المقرر أو الدكتور أو الطالب...'
                  : 'Enter course, faculty member, or student name...'
              }
              className="md:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="bg-[#00A896] hover:bg-[#0F2C59] text-white font-bold py-2 px-4 rounded-lg text-sm transition"
            >
              {isAr ? 'إضافة للنطاق' : 'Add to Scope'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث داخل قوائم المقررات والدكاترة والطلاب...'
                  : 'Search inside courses, faculty, and students lists...'
              }
              className="flex-1 min-w-[220px] border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold"
              >
                {isAr ? 'مسح البحث' : 'Clear Search'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {(['courses', 'faculty', 'students'] as EntryCategory[]).map((cat) => {
              const indexedItems = currentScope[cat]
                .map((item, idx) => ({ item, idx }))
                .filter(({ item }) =>
                  normalizedQuery ? item.toLowerCase().includes(normalizedQuery) : true
                );

              return (
                <div key={cat} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="font-bold text-[#0F2C59] text-sm mb-2">
                    {categoryLabel(cat)} ({indexedItems.length} / {currentScope[cat
cd ~/UST-by-BAH/web-admin && cat << 'EOF' > src/app/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { INITIAL_UST_CONFIG, AcademicYearConfig } from '../data/cmhsStructure';
import {
  ScopeEntries,
  PersistedState,
  exportAsJson,
  exportAsCsv,
  exportAsExcel,
  exportAsWord,
  exportAsPdf,
  importFromUploadedFile,
} from '../utils/fileIO';

type Lang = 'ar' | 'en';
type EntryCategory = 'courses' | 'faculty' | 'students';

const STORAGE_KEY = 'ust_by_bah_state_v1';

const EMPTY_SCOPE: ScopeEntries = {
  courses: [],
  faculty: [],
  students: [],
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [config, setConfig] = useState<AcademicYearConfig>(INITIAL_UST_CONFIG);
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(INITIAL_UST_CONFIG.departments[0].code);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number>(1);
  const [category, setCategory] = useState<EntryCategory>('courses');
  const [entryInput, setEntryInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scopeStore, setScopeStore] = useState<Record<string, ScopeEntries>>({});
  const [jsonTransfer, setJsonTransfer] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
    } catch {
      // Ignore malformed storage data
    }
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = { config, scopeStore };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, scopeStore]);

  const formatDate = (val: string) => (val ? val : isAr ? 'غير محدد' : 'Unset');

  const activeDept =
    config.departments.find((d) => d.code === selectedDeptCode) || config.departments[0];

  const scopeKey = `${config.academicYear}__S${selectedSemesterId}__${activeDept.code}__L${selectedLevel}`;
  const currentScope: ScopeEntries = scopeStore[scopeKey] || EMPTY_SCOPE;
  const fullState: PersistedState = { config, scopeStore };
  const exportBaseName = `ust-by-bah-${config.academicYear}`;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const totals = Object.values(scopeStore).reduce(
    (acc, entry) => {
      acc.courses += entry.courses?.length || 0;
      acc.faculty += entry.faculty?.length || 0;
      acc.students += entry.students?.length || 0;
      return acc;
    },
    { courses: 0, faculty: 0, students: 0 }
  );

  const handleSaveDates = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(
      isAr
        ? 'تم حفظ تواريخ السنة الأكاديمية والفصول محلياً.'
        : 'Academic year and semester dates saved locally.'
    );
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = entryInput.trim();
    if (!trimmed) return;

    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [category]: [...existing[category], trimmed],
        },
      };
    });

    setEntryInput('');
    setStatusMsg(
      isAr
        ? 'تمت إضافة العنصر وحفظه محلياً في المتصفح.'
        : 'Entry added and saved locally in browser storage.'
    );
  };

  const handleRemoveEntry = (cat: EntryCategory, index: number) => {
    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [cat]: existing[cat].filter((_, idx) => idx !== index),
        },
      };
    });
  };

  const handleExportJson = () => {
    setJsonTransfer(JSON.stringify(fullState, null, 2));
    exportAsJson(fullState, exportBaseName);
    setStatusMsg(isAr ? 'تم تصدير ملف JSON.' : 'JSON file exported.');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonTransfer) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
      setStatusMsg(
        isAr
          ? 'تم استيراد بيانات JSON وتحديث النظام بنجاح.'
          : 'JSON data imported and state updated successfully.'
      );
    } catch {
      setStatusMsg(
        isAr
          ? 'صيغة JSON غير صالحة، يرجى التحقق من النص.'
          : 'Invalid JSON format, please check your input.'
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importFromUploadedFile(file, fullState, scopeKey);
      setConfig(imported.config);
      setScopeStore(imported.scopeStore);
      setStatusMsg(
        isAr
          ? `تم استيراد الملف (${file.name}) بنجاح.`
          : `Imported file (${file.name}) successfully.`
      );
    } catch {
      setStatusMsg(
        isAr
          ? `تعذر قراءة الملف (${file.name}).`
          : `Failed to read file (${file.name}).`
      );
    } finally {
      e.target.value = '';
    }
  };

  const categoryLabel = (cat: EntryCategory) => {
    if (cat === 'courses') return isAr ? 'المقررات' : 'Courses';
    if (cat === 'faculty') return isAr ? 'أعضاء هيئة التدريس' : 'Faculty';
    return isAr ? 'الطلاب' : 'Students';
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

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي المقررات (كل النطاقات)' : 'Total Courses (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.courses}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي أعضاء هيئة التدريس' : 'Total Faculty (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#00A896] mt-1">{totals.faculty}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي الطلاب (كل النطاقات)' : 'Total Students (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.students}</div>
          </div>
        </section>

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
              <div
                key={sem.id}
                onClick={() => setSelectedSemesterId(sem.id)}
                className={`p-4 rounded-xl border cursor-pointer space-y-3 transition ${
                  selectedSemesterId === sem.id
                    ? 'bg-teal-50/40 border-[#00A896]'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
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
                ? '6 أقسام × 5 مستويات لكل قسم — اختر قسماً ومستوى لاستعراض الهيكل وإدخال البيانات'
                : '6 Departments × 5 Levels per department — Select a department and level to manage scope data'}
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
              ? `${activeDept.nameAr} (${activeDept.code}) — المستوى ${selectedLevel} — الفصل ${selectedSemesterId} | السنة ${config.academicYear}`
              : `${activeDept.nameEn} (${activeDept.code}) — Level ${selectedLevel} — Semester ${selectedSemesterId} | Year ${config.academicYear}`}
          </div>

          <form onSubmit={handleAddEntry} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EntryCategory)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="courses">{categoryLabel('courses')}</option>
              <option value="faculty">{categoryLabel('faculty')}</option>
              <option value="students">{categoryLabel('students')}</option>
            </select>
            <input
              type="text"
              value={entryInput}
              onChange={(e) => setEntryInput(e.target.value)}
              placeholder={
                isAr
                  ? 'أدخل اسم المقرر أو الدكتور أو الطالب...'
                  : 'Enter course, faculty member, or student name...'
              }
              className="md:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="bg-[#00A896] hover:bg-[#0F2C59] text-white font-bold py-2 px-4 rounded-lg text-sm transition"
            >
              {isAr ? 'إضافة للنطاق' : 'Add to Scope'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث داخل قوائم المقررات والدكاترة والطلاب...'
                  : 'Search inside courses, faculty, and students lists...'
              }
              className="flex-1 min-w-[220px] border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold"
              >
                {isAr ? 'مسح البحث' : 'Clear Search'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {(['courses', 'faculty', 'students'] as EntryCategory[]).map((cat) => {
              const indexedItems = currentScope[cat]
                .map((item, idx) => ({ item, idx }))
                .filter(({ item }) =>
                  normalizedQuery ? item.toLowerCase().includes(normalizedQuery) : true
                );

              return (
                <div key={cat} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="font-bold text-[#0F2C59] text-sm mb-2">
                    {categoryLabel(cat)} ({indexedItems.length} / {currentScope[cat
cd ~/UST-by-BAH/web-admin && cat << 'EOF' > src/app/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { INITIAL_UST_CONFIG, AcademicYearConfig } from '../data/cmhsStructure';
import {
  ScopeEntries,
  PersistedState,
  exportAsJson,
  exportAsCsv,
  exportAsExcel,
  exportAsWord,
  exportAsPdf,
  importFromUploadedFile,
} from '../utils/fileIO';

type Lang = 'ar' | 'en';
type EntryCategory = 'courses' | 'faculty' | 'students';

const STORAGE_KEY = 'ust_by_bah_state_v1';

const EMPTY_SCOPE: ScopeEntries = {
  courses: [],
  faculty: [],
  students: [],
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [config, setConfig] = useState<AcademicYearConfig>(INITIAL_UST_CONFIG);
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(INITIAL_UST_CONFIG.departments[0].code);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number>(1);
  const [category, setCategory] = useState<EntryCategory>('courses');
  const [entryInput, setEntryInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scopeStore, setScopeStore] = useState<Record<string, ScopeEntries>>({});
  const [jsonTransfer, setJsonTransfer] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
    } catch {
      // Ignore malformed storage data
    }
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = { config, scopeStore };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, scopeStore]);

  const formatDate = (val: string) => (val ? val : isAr ? 'غير محدد' : 'Unset');

  const activeDept =
    config.departments.find((d) => d.code === selectedDeptCode) || config.departments[0];

  const scopeKey = `${config.academicYear}__S${selectedSemesterId}__${activeDept.code}__L${selectedLevel}`;
  const currentScope: ScopeEntries = scopeStore[scopeKey] || EMPTY_SCOPE;
  const fullState: PersistedState = { config, scopeStore };
  const exportBaseName = `ust-by-bah-${config.academicYear}`;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const totals = Object.values(scopeStore).reduce(
    (acc, entry) => {
      acc.courses += entry.courses?.length || 0;
      acc.faculty += entry.faculty?.length || 0;
      acc.students += entry.students?.length || 0;
      return acc;
    },
    { courses: 0, faculty: 0, students: 0 }
  );

  const handleSaveDates = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(
      isAr
        ? 'تم حفظ تواريخ السنة الأكاديمية والفصول محلياً.'
        : 'Academic year and semester dates saved locally.'
    );
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = entryInput.trim();
    if (!trimmed) return;

    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [category]: [...existing[category], trimmed],
        },
      };
    });

    setEntryInput('');
    setStatusMsg(
      isAr
        ? 'تمت إضافة العنصر وحفظه محلياً في المتصفح.'
        : 'Entry added and saved locally in browser storage.'
    );
  };

  const handleRemoveEntry = (cat: EntryCategory, index: number) => {
    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [cat]: existing[cat].filter((_, idx) => idx !== index),
        },
      };
    });
  };

  const handleExportJson = () => {
    setJsonTransfer(JSON.stringify(fullState, null, 2));
    exportAsJson(fullState, exportBaseName);
    setStatusMsg(isAr ? 'تم تصدير ملف JSON.' : 'JSON file exported.');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonTransfer) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
      setStatusMsg(
        isAr
          ? 'تم استيراد بيانات JSON وتحديث النظام بنجاح.'
          : 'JSON data imported and state updated successfully.'
      );
    } catch {
      setStatusMsg(
        isAr
          ? 'صيغة JSON غير صالحة، يرجى التحقق من النص.'
          : 'Invalid JSON format, please check your input.'
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importFromUploadedFile(file, fullState, scopeKey);
      setConfig(imported.config);
      setScopeStore(imported.scopeStore);
      setStatusMsg(
        isAr
          ? `تم استيراد الملف (${file.name}) بنجاح.`
          : `Imported file (${file.name}) successfully.`
      );
    } catch {
      setStatusMsg(
        isAr
          ? `تعذر قراءة الملف (${file.name}).`
          : `Failed to read file (${file.name}).`
      );
    } finally {
      e.target.value = '';
    }
  };

  const categoryLabel = (cat: EntryCategory) => {
    if (cat === 'courses') return isAr ? 'المقررات' : 'Courses';
    if (cat === 'faculty') return isAr ? 'أعضاء هيئة التدريس' : 'Faculty';
    return isAr ? 'الطلاب' : 'Students';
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

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي المقررات (كل النطاقات)' : 'Total Courses (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.courses}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي أعضاء هيئة التدريس' : 'Total Faculty (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#00A896] mt-1">{totals.faculty}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي الطلاب (كل النطاقات)' : 'Total Students (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.students}</div>
          </div>
        </section>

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
              <div
                key={sem.id}
                onClick={() => setSelectedSemesterId(sem.id)}
                className={`p-4 rounded-xl border cursor-pointer space-y-3 transition ${
                  selectedSemesterId === sem.id
                    ? 'bg-teal-50/40 border-[#00A896]'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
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
                ? '6 أقسام × 5 مستويات لكل قسم — اختر قسماً ومستوى لاستعراض الهيكل وإدخال البيانات'
                : '6 Departments × 5 Levels per department — Select a department and level to manage scope data'}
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
              ? `${activeDept.nameAr} (${activeDept.code}) — المستوى ${selectedLevel} — الفصل ${selectedSemesterId} | السنة ${config.academicYear}`
              : `${activeDept.nameEn} (${activeDept.code}) — Level ${selectedLevel} — Semester ${selectedSemesterId} | Year ${config.academicYear}`}
          </div>

          <form onSubmit={handleAddEntry} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EntryCategory)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="courses">{categoryLabel('courses')}</option>
              <option value="faculty">{categoryLabel('faculty')}</option>
              <option value="students">{categoryLabel('students')}</option>
            </select>
            <input
              type="text"
              value={entryInput}
              onChange={(e) => setEntryInput(e.target.value)}
              placeholder={
                isAr
                  ? 'أدخل اسم المقرر أو الدكتور أو الطالب...'
                  : 'Enter course, faculty member, or student name...'
              }
              className="md:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="bg-[#00A896] hover:bg-[#0F2C59] text-white font-bold py-2 px-4 rounded-lg text-sm transition"
            >
              {isAr ? 'إضافة للنطاق' : 'Add to Scope'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث داخل قوائم المقررات والدكاترة والطلاب...'
                  : 'Search inside courses, faculty, and students lists...'
              }
              className="flex-1 min-w-[220px] border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold"
              >
                {isAr ? 'مسح البحث' : 'Clear Search'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {(['courses', 'faculty', 'students'] as EntryCategory[]).map((cat) => {
              const indexedItems = currentScope[cat]
                .map((item, idx) => ({ item, idx }))
                .filter(({ item }) =>
                  normalizedQuery ? item.toLowerCase().includes(normalizedQuery) : true
                );

              return (
                <div key={cat} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="font-bold text-[#0F2C59] text-sm mb-2">
                    {categoryLabel(cat)} ({indexedItems.length} / {currentScope[cat
cd ~/UST-by-BAH/web-admin && cat << 'EOF' > src/app/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { INITIAL_UST_CONFIG, AcademicYearConfig } from '../data/cmhsStructure';
import {
  ScopeEntries,
  PersistedState,
  exportAsJson,
  exportAsCsv,
  exportAsExcel,
  exportAsWord,
  exportAsPdf,
  importFromUploadedFile,
} from '../utils/fileIO';

type Lang = 'ar' | 'en';
type EntryCategory = 'courses' | 'faculty' | 'students';

const STORAGE_KEY = 'ust_by_bah_state_v1';

const EMPTY_SCOPE: ScopeEntries = {
  courses: [],
  faculty: [],
  students: [],
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [config, setConfig] = useState<AcademicYearConfig>(INITIAL_UST_CONFIG);
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(INITIAL_UST_CONFIG.departments[0].code);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number>(1);
  const [category, setCategory] = useState<EntryCategory>('courses');
  const [entryInput, setEntryInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scopeStore, setScopeStore] = useState<Record<string, ScopeEntries>>({});
  const [jsonTransfer, setJsonTransfer] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
    } catch {
      // Ignore malformed storage data
    }
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = { config, scopeStore };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, scopeStore]);

  const formatDate = (val: string) => (val ? val : isAr ? 'غير محدد' : 'Unset');

  const activeDept =
    config.departments.find((d) => d.code === selectedDeptCode) || config.departments[0];

  const scopeKey = `${config.academicYear}__S${selectedSemesterId}__${activeDept.code}__L${selectedLevel}`;
  const currentScope: ScopeEntries = scopeStore[scopeKey] || EMPTY_SCOPE;
  const fullState: PersistedState = { config, scopeStore };
  const exportBaseName = `ust-by-bah-${config.academicYear}`;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const totals = Object.values(scopeStore).reduce(
    (acc, entry) => {
      acc.courses += entry.courses?.length || 0;
      acc.faculty += entry.faculty?.length || 0;
      acc.students += entry.students?.length || 0;
      return acc;
    },
    { courses: 0, faculty: 0, students: 0 }
  );

  const handleSaveDates = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(
      isAr
        ? 'تم حفظ تواريخ السنة الأكاديمية والفصول محلياً.'
        : 'Academic year and semester dates saved locally.'
    );
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = entryInput.trim();
    if (!trimmed) return;

    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [category]: [...existing[category], trimmed],
        },
      };
    });

    setEntryInput('');
    setStatusMsg(
      isAr
        ? 'تمت إضافة العنصر وحفظه محلياً في المتصفح.'
        : 'Entry added and saved locally in browser storage.'
    );
  };

  const handleRemoveEntry = (cat: EntryCategory, index: number) => {
    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [cat]: existing[cat].filter((_, idx) => idx !== index),
        },
      };
    });
  };

  const handleExportJson = () => {
    setJsonTransfer(JSON.stringify(fullState, null, 2));
    exportAsJson(fullState, exportBaseName);
    setStatusMsg(isAr ? 'تم تصدير ملف JSON.' : 'JSON file exported.');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonTransfer) as PersistedState;
      if (parsed.config) setConfig(parsed.config);
      if (parsed.scopeStore) setScopeStore(parsed.scopeStore);
      setStatusMsg(
        isAr
          ? 'تم استيراد بيانات JSON وتحديث النظام بنجاح.'
          : 'JSON data imported and state updated successfully.'
      );
    } catch {
      setStatusMsg(
        isAr
          ? 'صيغة JSON غير صالحة، يرجى التحقق من النص.'
          : 'Invalid JSON format, please check your input.'
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importFromUploadedFile(file, fullState, scopeKey);
      setConfig(imported.config);
      setScopeStore(imported.scopeStore);
      setStatusMsg(
        isAr
          ? `تم استيراد الملف (${file.name}) بنجاح.`
          : `Imported file (${file.name}) successfully.`
      );
    } catch {
      setStatusMsg(
        isAr
          ? `تعذر قراءة الملف (${file.name}).`
          : `Failed to read file (${file.name}).`
      );
    } finally {
      e.target.value = '';
    }
  };

  const categoryLabel = (cat: EntryCategory) => {
    if (cat === 'courses') return isAr ? 'المقررات' : 'Courses';
    if (cat === 'faculty') return isAr ? 'أعضاء هيئة التدريس' : 'Faculty';
    return isAr ? 'الطلاب' : 'Students';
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

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي المقررات (كل النطاقات)' : 'Total Courses (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.courses}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي أعضاء هيئة التدريس' : 'Total Faculty (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#00A896] mt-1">{totals.faculty}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs text-slate-500 font-semibold">
              {isAr ? 'إجمالي الطلاب (كل النطاقات)' : 'Total Students (All Scopes)'}
            </div>
            <div className="text-2xl font-bold text-[#0F2C59] mt-1">{totals.students}</div>
          </div>
        </section>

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
              <div
                key={sem.id}
                onClick={() => setSelectedSemesterId(sem.id)}
                className={`p-4 rounded-xl border cursor-pointer space-y-3 transition ${
                  selectedSemesterId === sem.id
                    ? 'bg-teal-50/40 border-[#00A896]'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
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
                ? '6 أقسام × 5 مستويات لكل قسم — اختر قسماً ومستوى لاستعراض الهيكل وإدخال البيانات'
                : '6 Departments × 5 Levels per department — Select a department and level to manage scope data'}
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
              ? `${activeDept.nameAr} (${activeDept.code}) — المستوى ${selectedLevel} — الفصل ${selectedSemesterId} | السنة ${config.academicYear}`
              : `${activeDept.nameEn} (${activeDept.code}) — Level ${selectedLevel} — Semester ${selectedSemesterId} | Year ${config.academicYear}`}
          </div>

          <form onSubmit={handleAddEntry} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EntryCategory)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="courses">{categoryLabel('courses')}</option>
              <option value="faculty">{categoryLabel('faculty')}</option>
              <option value="students">{categoryLabel('students')}</option>
            </select>
            <input
              type="text"
              value={entryInput}
              onChange={(e) => setEntryInput(e.target.value)}
              placeholder={
                isAr
                  ? 'أدخل اسم المقرر أو الدكتور أو الطالب...'
                  : 'Enter course, faculty member, or student name...'
              }
              className="md:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="bg-[#00A896] hover:bg-[#0F2C59] text-white font-bold py-2 px-4 rounded-lg text-sm transition"
            >
              {isAr ? 'إضافة للنطاق' : 'Add to Scope'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث داخل قوائم المقررات والدكاترة والطلاب...'
                  : 'Search inside courses, faculty, and students lists...'
              }
              className="flex-1 min-w-[220px] border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold"
              >
                {isAr ? 'مسح البحث' : 'Clear Search'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {(['courses', 'faculty', 'students'] as EntryCategory[]).map((cat) => {
              const indexedItems = currentScope[cat]
                .map((item, idx) => ({ item, idx }))
                .filter(({ item }) =>
                  normalizedQuery ? item.toLowerCase().includes(normalizedQuery) : true
                );

              return (
                <div key={cat} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="font-bold text-[#0F2C59] text-sm mb-2">
                    {categoryLabel(cat)} ({indexedItems.length} / {currentScope[cat].length})
                  </div>
                  {indexedItems.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      {normalizedQuery
                        ? isAr
                          ? 'لا توجد نتائج مطابقة للبحث.'
                          : 'No matching entries found.'
                        : isAr
                          ? 'لا توجد عناصر مضافة بعد.'
                          : 'No entries added yet.'}
                    </p>
                  ) : (
                    <ul className="space-y-1.5 text-xs">
                      {indexedItems.map(({ item, idx }) => (
                        <li
                          key={`${cat}-${idx}`}
                          className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                        >
                          <span className="text-slate-800">{item}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveEntry(cat, idx)}
                            className="text-red-600 font-bold px-1.5"
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#0F2C59]">
              {isAr ? 'استيراد وتصدير الملفات (JSON, CSV, Excel, Word, PDF)' : 'Import & Export Files (JSON, CSV, Excel, Word, PDF)'}
            </h2>
            <label className="cursor-pointer bg-[#00A896] hover:bg-[#0F2C59] text-white px-4 py-2 rounded-lg text-xs font-bold transition">
              {isAr ? 'استيراد ملف من الجهاز' : 'Import File from Device'}
              <input
                type="file"
                accept=".json,.csv,.xls,.xlsx,.doc,.docx,.txt,.html"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="bg-[#0F2C59] text-white px-3.5 py-2 rounded-lg text-xs font-bold"
            >
              {isAr ? 'تصدير JSON' : 'Export JSON'}
            </button>
            <button
              type="button"
              onClick={() => {
                exportAsCsv(fullState, exportBaseName);
                setStatusMsg(isAr ? 'تم تصدير ملف CSV.' : 'CSV file exported.');
              }}
              className="bg-[#0F2C59] text-white px-3.5 py-2 rounded-lg text-xs font-bold"
            >
              {isAr ? 'تصدير CSV' : 'Export CSV'}
            </button>
            <button
              type="button"
              onClick={() => {
                exportAsExcel(fullState, exportBaseName);
                setStatusMsg(isAr ? 'تم تصدير ملف Excel (.xls).' : 'Excel (.xls) file exported.');
              }}
              className="bg-[#0F2C59] text-white px-3.5 py-2 rounded-lg text-xs font-bold"
            >
              {isAr ? 'تصدير Excel' : 'Export Excel'}
            </button>
            <button
              type="button"
              onClick={() => {
                exportAsWord(fullState, exportBaseName);
                setStatusMsg(isAr ? 'تم تصدير ملف Word (.doc).' : 'Word (.doc) file exported.');
              }}
              className="bg-[#0F2C59] text-white px-3.5 py-2 rounded-lg text-xs font-bold"
            >
              {isAr ? 'تصدير Word' : 'Export Word'}
            </button>
            <button
              type="button"
              onClick={() => {
                exportAsPdf(fullState);
                setStatusMsg(isAr ? 'تم فتح نافذة تصدير/طباعة PDF.' : 'PDF export/print dialog opened.');
              }}
              className="bg-[#00A896] text-white px-3.5 py-2 rounded-lg text-xs font-bold"
            >
              {isAr ? 'تصدير PDF' : 'Export PDF'}
            </button>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                {isAr ? 'استيراد / لصق JSON المباشر' : 'Direct JSON Paste / Import'}
              </span>
              <button
                type="button"
                onClick={handleImportJson}
                className="bg-slate-800 text-white px-3 py-1 rounded-lg text-xs font-bold"
              >
                {isAr ? 'تطبيق نص JSON' : 'Apply JSON Text'}
              </button>
            </div>
            <textarea
              rows={4}
              value={jsonTransfer}
              onChange={(e) => setJsonTransfer(e.target.value)}
              placeholder={
                isAr
                  ? 'الصق نص JSON هنا لاستيراده مباشرة...'
                  : 'Paste JSON text here to import directly...'
              }
              className="w-full border border-slate-300 rounded-lg p-3 text-xs font-mono"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
