'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { INITIAL_UST_CONFIG, AcademicYearConfig } from '../data/cmhsStructure';
import {
  ScopeEntries,
  exportAsJson,
  exportAsCsv,
  exportAsExcel,
  exportAsWord,
  exportAsPdf,
} from '../utils/fileIO';

type Lang = 'ar' | 'en';
type TabKey = 'academic' | 'courses-attendance' | 'users-access' | 'reports-audit' | 'export';
type EntryCategory = 'courses' | 'faculty' | 'students';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000';
const TOKEN_KEY = 'ust_by_bah_token_v1';
const USER_KEY = 'ust_by_bah_user_v1';

const EMPTY_SCOPE: ScopeEntries = {
  courses: [],
  faculty: [],
  students: [],
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [activeTab, setActiveTab] = useState<TabKey>('academic');

  // Auth & API state
  const [token, setToken] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [universityId, setUniversityId] = useState<string>('SUPER-ADMIN-01');
  const [password, setPassword] = useState<string>('UST@Marib2026!');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [apiHealth, setApiHealth] = useState<string>('غير مفحوص');
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Academic & Local state
  const [config, setConfig] = useState<AcademicYearConfig>(INITIAL_UST_CONFIG);
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(INITIAL_UST_CONFIG.departments[0].code);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number>(1);
  const [category, setCategory] = useState<EntryCategory>('courses');
  const [entryInput, setEntryInput] = useState<string>('');
  const [bulkInput, setBulkInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scopeStore, setScopeStore] = useState<Record<string, ScopeEntries>>({});

  // Backend live data
  const [academicStructure, setAcademicStructure] = useState<any>(null);
  const [newYearName, setNewYearName] = useState<string>('2026-2027');
  const [newCourseCode, setNewCourseCode] = useState<string>('PHARM-301');
  const [newCourseNameAr, setNewCourseNameAr] = useState<string>('علم الأدوية السريري');
  const [newCourseNameEn, setNewCourseNameEn] = useState<string>('Clinical Pharmacology');

  const [levels, setLevels] = useState<any[]>([]);
  const [selectedLevelId, setSelectedLevelId] = useState<string>('');
  const [lectures, setLectures] = useState<any[]>([]);
  const [attendanceNotes, setAttendanceNotes] = useState<string>('تسجيل حضور المحاضرة من لوحة الإدارة');

  const [users, setUsers] = useState<any[]>([]);
  const [permissionsCatalog, setPermissionsCatalog] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedUserPerms, setSelectedUserPerms] = useState<string[]>([]);
  const [deviceIdToRevoke, setDeviceIdToRevoke] = useState<string>('');

  const [overview, setOverview] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  const apiFetch = useCallback(
    async (path: string, init: RequestInit = {}, authToken = token) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(init.headers as Record<string, string> || {}),
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
      const text = await res.text();
      let data: any = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      if (!res.ok) {
        throw new Error((data && (data.message || data.error)) || `HTTP ${res.status}`);
      }
      return data;
    },
    [token],
  );

  const checkHealth = useCallback(async () => {
    try {
      const h = await fetch(`${API_BASE}/health`);
      if (h.ok) {
        const body = await h.json().catch(() => ({}));
        setApiHealth(body?.profile ? `متصل (${body.profile})` : 'متصل');
      } else {
        setApiHealth(`حالة ${h.status}`);
      }
    } catch {
      setApiHealth('غير متصل');
    }
  }, []);

  const loadDashboardData = useCallback(
    async (authToken = token) => {
      if (!authToken) return;
      try {
        const [structRes, ovRes, auditRes, usersRes, catalogRes, levelsRes] = await Promise.allSettled([
          apiFetch('/academic/structure', {}, authToken),
          apiFetch('/reports/overview', {}, authToken),
          apiFetch('/reports/audit-logs', {}, authToken),
          apiFetch('/users', {}, authToken),
          apiFetch('/users/permissions/catalog', {}, authToken),
          apiFetch('/courses/levels', {}, authToken),
        ]);

        if (structRes.status === 'fulfilled') setAcademicStructure(structRes.value);
        if (ovRes.status === 'fulfilled') setOverview(ovRes.value);
        if (auditRes.status === 'fulfilled') {
          setAuditLogs(Array.isArray(auditRes.value) ? auditRes.value : auditRes.value?.items || []);
        }
        if (usersRes.status === 'fulfilled') {
          const list = Array.isArray(usersRes.value) ? usersRes.value : usersRes.value?.items || [];
          setUsers(list);
          if (list.length > 0 && !selectedUserId) {
            setSelectedUserId(list[0].id);
            setSelectedUserPerms(list[0].permissions || []);
          }
        }
        if (catalogRes.status === 'fulfilled') {
          setPermissionsCatalog(Array.isArray(catalogRes.value) ? catalogRes.value : catalogRes.value?.items || []);
        }
        if (levelsRes.status === 'fulfilled') {
          const lvlList = Array.isArray(levelsRes.value) ? levelsRes.value : levelsRes.value?.items || [];
          setLevels(lvlList);
          if (lvlList.length > 0 && !selectedLevelId) {
            setSelectedLevelId(lvlList[0].id);
          }
        }
      } catch (e: any) {
        setStatusMsg(`تعذر تحديث بعض البيانات: ${e.message}`);
      }
    },
    [token, apiFetch, selectedUserId, selectedLevelId],
  );

  useEffect(() => {
    checkHealth();
    const savedToken = localStorage.getItem(TOKEN_KEY) || '';
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedToken) {
      setToken(savedToken);
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
        } catch {}
      }
      loadDashboardData(savedToken);
    }
  }, [checkHealth, loadDashboardData]);

  useEffect(() => {
    if (!token || !selectedLevelId) return;
    apiFetch(`/courses/levels/${selectedLevelId}/lectures`)
      .then((res) => setLectures(Array.isArray(res) ? res : res?.items || []))
      .catch(() => {});
  }, [token, selectedLevelId, apiFetch]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setStatusMsg('');
    try {
      const res = await apiFetch(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({
            universityId,
            password,
            deviceFingerprint: 'web-admin-browser-session',
            deviceName: 'UST Web Admin Dashboard',
            platform: 'web',
          }),
        },
        '',
      );
      const accessToken = res?.accessToken || res?.token || res?.data?.accessToken || '';const accessToken = res?.accessToken || res?.token || res?.data?.accessToken || '';
      if (!accessToken) throw new Error('لم يتم استلام رمز الدخول من الخادم');
      localStorage.setItem(TOKEN_KEY, accessToken);
      if (res.user) localStorage.setItem(USER_KEY, JSON.stringify(res.user));
      setToken(accessToken);
      setCurrentUser(res.user || { universityId });
      setStatusMsg('تم تسجيل الدخول بنجاح وربط الجلسة بالخادم.');
      await loadDashboardData(accessToken);
    } catch (err: any) {
      setStatusMsg(`فشل تسجيل الدخول: ${err.message}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await apiFetch('/auth/logout', { method: 'POST' });
      }
    } catch {}
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken('');
    setCurrentUser(null);
    setStatusMsg('تم تسجيل الخروج.');
  };

  const handleCreateAcademicYear = async () => {
    if (!newYearName.trim()) return;
    try {
      await apiFetch('/academic/years', {
        method: 'POST',
        body: JSON.stringify({ name: newYearName.trim(), isCurrent: true }),
      });
      setStatusMsg(`تمت إضافة السنة الأكاديمية ${newYearName.trim()}.`);
      await loadDashboardData();
    } catch (e: any) {
      setStatusMsg(`خطأ في إضافة السنة: ${e.message}`);
    }
  };

  const handleCreateCourse = async () => {
    if (!newCourseCode.trim() || !newCourseNameAr.trim()) return;
    try {
      await apiFetch('/academic/courses', {
        method: 'POST',
        body: JSON.stringify({
          code: newCourseCode.trim(),
          nameAr: newCourseNameAr.trim(),
          nameEn: newCourseNameEn.trim() || newCourseNameAr.trim(),
          levelId: selectedLevelId || undefined,
        }),
      });
      setStatusMsg(`تمت إضافة المقرر ${newCourseCode.trim()}.`);
      await loadDashboardData();
    } catch (e: any) {
      setStatusMsg(`خطأ في إضافة المقرر: ${e.message}`);
    }
  };

  const handleToggleSemester = async (sem: any) => {
    try {
      await apiFetch(`/academic/semesters/${sem.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !sem.isActive }),
      });
      setStatusMsg(`تم تحديث حالة الفصل ${sem.nameAr || sem.number}.`);
      await loadDashboardData();
    } catch (e: any) {
      setStatusMsg(`تعذر تحديث الفصل: ${e.message}`);
    }
  };

  const handleRecordAttendance = async () => {
    if (!selectedLevelId) return;
    try {
      await apiFetch(`/courses/levels/${selectedLevelId}/attendance`, {
        method: 'POST',
        body: JSON.stringify({ notes: attendanceNotes, presentAll: true }),
      });
      setStatusMsg('تم تسجيل الحضور للمستوى المحدد.');
    } catch (e: any) {
      setStatusMsg(`تعذر تسجيل الحضور: ${e.message}`);
    }
  };

  const handleUpdateUserStatus = async (userId: string, approvalStatus: string) => {
    try {
      await apiFetch(`/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      });
      setStatusMsg(`تم تحديث حالة المستخدم إلى ${approvalStatus}.`);
      await loadDashboardData();
    } catch (e: any) {
      setStatusMsg(`تعذر تحديث الحالة: ${e.message}`);
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedUserId) return;
    try {
      await apiFetch(`/users/${selectedUserId}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permissions: selectedUserPerms }),
      });
      setStatusMsg('تم حفظ صلاحيات المستخدم.');
      await loadDashboardData();
    } catch (e: any) {
      setStatusMsg(`تعذر حفظ الصلاحيات: ${e.message}`);
    }
  };

  const handleRevokeDevice = async () => {
    if (!deviceIdToRevoke.trim()) return;
    try {
      await apiFetch(`/users/devices/${deviceIdToRevoke.trim()}/revoke`, { method: 'POST' });
      setStatusMsg(`تم إلغاء الجهاز ${deviceIdToRevoke.trim()}.`);
      setDeviceIdToRevoke('');
      await loadDashboardData();
    } catch (e: any) {
      setStatusMsg(`تعذر إلغاء الجهاز: ${e.message}`);
    }
  };

  const scopeKey = `${selectedDeptCode}_L${selectedLevel}_S${selectedSemesterId}`;
  const currentScope = scopeStore[scopeKey] || EMPTY_SCOPE;
  const currentDept = config.departments.find((d) => d.code === selectedDeptCode) || config.departments[0];

  const addSingleEntry = () => {
    const val = entryInput.trim();
    if (!val) return;
    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [category]: [...existing[category], val],
        },
      };
    });
    setEntryInput('');
  };

  const addBulkEntries = () => {
    const lines = bulkInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    setScopeStore((prev) => {
      const existing = prev[scopeKey] || EMPTY_SCOPE;
      return {
        ...prev,
        [scopeKey]: {
          ...existing,
          [category]: [...existing[category], ...lines],
        },
      };
    });
    setBulkInput('');
  };

  const filteredItems = currentScope[category].filter((item) =>
    item.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const exportPayload = {
    academicYear: config.academicYear,
    branch: config.branchNameAr,
    scopeKey,
    overview,
    scopeStore,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow">
        <div>
          <h1 className="text-xl font-bold">
            {isAr ? 'UST by BAH — لوحة التحكم الإدارية' : 'UST by BAH — Admin Dashboard'}
          </h1>
          <p className="text-xs text-slate-300">
            {isAr
              ? `الجامعة والعلوم والتكنولوجيا - فرع مأرب | الخادم: ${API_BASE} (${apiHealth})`
              : `UST Marib Branch | API: ${API_BASE} (${apiHealth})`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={checkHealth}
            className="px-3 py-1.5 text-xs rounded bg-slate-800 hover:bg-slate-700 border border-slate-700"
          >
            {isAr ? 'فحص الخادم' : 'Check API'}
          </button>
          <button
            onClick={() => setLang(isAr ? 'en' : 'ar')}
            className="px-3 py-1.5 text-xs rounded bg-blue-600 hover:bg-blue-500 font-medium"
          >
            {isAr ? 'English' : 'العربية'}
          </button>
          {token && (
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-xs rounded bg-rose-600 hover:bg-rose-500 font-medium"
            >
              {isAr ? 'خروج' : 'Logout'}
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {statusMsg && (
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-sm flex justify-between items-center">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')} className="text-xs underline">
              {isAr ? 'إغلاق' : 'Dismiss'}
            </button>
          </div>
        )}

        {/* Auth Card */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          {!token ? (
            <form onSubmit={handleLogin} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {isAr ? 'المعرّف الجامعي (University ID)' : 'University ID'}
                </label>
                <input
                  value={universityId}
                  onChange={(e) => setUniversityId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {isAr ? 'كلمة المرور' : 'Password'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
              >
                {authLoading ? (isAr ? 'جاري الدخول...' : 'Signing in...') : isAr ? 'تسجيل الدخول' : 'Sign In'}
              </button>
              <div className="text-xs text-slate-500">
                {isAr ? 'الافتراضي: SUPER-ADMIN-01' : 'Default: SUPER-ADMIN-01'}
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <span className="font-semibold text-emerald-700">
                  {isAr ? 'جلسة نشطة:' : 'Active Session:'}{' '}
                </span>
                <span>{currentUser?.fullNameAr || currentUser?.universityId || universityId}</span>{' '}
                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {currentUser?.role || 'SUPER_ADMIN'}                </span>
              </div>
              <button
                onClick={() => loadDashboardData()}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium"
              >
                {isAr ? 'تحديث البيانات من الخادم' : 'Sync From API'}
              </button>
            </div>
          )}
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">{isAr ? 'السنوات الأكاديمية' : 'Academic Years'}</div>
            <div className="text-2xl font-bold mt-1">
              {academicStructure?.academicYears?.length ?? overview?.academicYearsCount ?? 1}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">{isAr ? 'الكليات / الأقسام' : 'Colleges / Depts'}</div>
            <div className="text-2xl font-bold mt-1">
              {academicStructure?.colleges?.length ?? config.departments.length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">{isAr ? 'المستخدمون' : 'Users'}</div>
            <div className="text-2xl font-bold mt-1">{users.length || overview?.usersCount || 0}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">{isAr ? 'سجلات التدقيق' : 'Audit Logs'}</div>
            <div className="text-2xl font-bold mt-1">{auditLogs.length || overview?.auditLogsCount || 0}</div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-2">
          {[
            { id: 'academic', ar: 'الهيكل الأكاديمي والمقررات', en: 'Academic & Courses' },
            { id: 'courses-attendance', ar: 'المحاضرات والحضور', en: 'Lectures & Attendance' },
            { id: 'users-access', ar: 'المستخدمون والصلاحيات والأجهزة', en: 'Users, Roles & Devices' },
            { id: 'reports-audit', ar: 'المؤشرات وسجل التدقيق', en: 'Overview & Audit Logs' },
            { id: 'export', ar: 'التصدير والنسخ', en: 'Export Data' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as TabKey)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </nav>

        {/* Tab 1: Academic & Courses */}
        {activeTab === 'academic' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <h2 className="font-bold text-base">{isAr ? 'إدارة الهيكل الأكاديمي (API)' : 'Academic Structure API'}</h2>

              <div className="space-y-2 border-b pb-4">
                <label className="block text-xs font-semibold text-slate-600">
                  {isAr ? 'إضافة سنة أكاديمية جديدة' : 'Add Academic Year'}
                </label>
                <div className="flex gap-2">
                  <input
                    value={newYearName}
                    onChange={(e) => setNewYearName(e.target.value)}
                    className="flex-1 px-3 py-1.5 border rounded-lg text-sm"
                    placeholder="2026-2027"
                  />
                  <button
                    onClick={handleCreateAcademicYear}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold"
                  >
                    {isAr ? 'إضافة' : 'Add'}
                  </button>
                </div>
              </div>

              <div className="space-y-2 border-b pb-4">
                <label className="block text-xs font-semibold text-slate-600">
                  {isAr ? 'إضافة مقرر دراسي' : 'Add Course'}
                </label>
                <input
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-lg text-sm"
                  placeholder="PHARM-301"
                />
                <input
                  value={newCourseNameAr}
                  onChange={(e) => setNewCourseNameAr(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-lg text-sm"
                  placeholder="اسم المقرر بالعربية"
                />
                <input
                  value={newCourseNameEn}
                  onChange={(e) => setNewCourseNameEn(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-lg text-sm"
                  placeholder="Course Name in English"
                />
                <button
                  onClick={handleCreateCourse}
                  className="w-full py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold"
                >
                  {isAr ? 'حفظ المقرر في الخادم' : 'Save Course to API'}
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-600">
                  {isAr ? 'السنوات والفصول الدراسية' : 'Academic Years & Semesters'}
                </h3>
                {(academicStructure?.academicYears || []).map((yr: any) => (
                  <div key={yr.id} className="p-2.5 rounded-lg bg-slate-50 border text-xs space-y-1.5">
                    <div className="font-bold flex justify-between">
                      <span>{yr.name}</span>
                      {yr.isCurrent && <span className="text-emerald-700">{isAr ? 'الحالية' : 'Current'}</span>}
                    </div>
                    {(yr.semesters || []).map((sem: any) => (
                      <div key={sem.id} className="flex items-center justify-between pt-1 border-t border-slate-200">
                        <span>{sem.nameAr || `Semester ${sem.number}`}</span>
                        <button
                          onClick={() => handleToggleSemester(sem)}
                          className={`px-2 py-0.5 rounded text-[11px] ${
                            sem.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {sem.isActive ? (isAr ? 'نشط' : 'Active') : isAr ? 'غير نشط' : 'Inactive'}
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base">
                  {isAr ? 'إدارة السجلات والقوائم حسب القسم والمستوى والفصل' : 'Scope Entries Manager'}
                </h2>
                <span className="text-xs px-2.5 py-1 rounded bg-slate-100 font-mono">{scopeKey}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={selectedDeptCode}
                  onChange={(e) => setSelectedDeptCode(e.target.value)}
                  className="px-3 py-2 border rounded-lg text-sm"
                >
                  {config.departments.map((d) => (
                    <option key={d.code} value={d.code}>
                      {isAr ? `${d.nameAr} (${d.code})` : `${d.nameEn} (${d.code})`}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(Number(e.target.value))}
                  className="px-3 py-2 border rounded-lg text-sm"
                >
                  {Array.from({ length: currentDept.levelsCount }, (_, i) => i + 1).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {isAr ? `المستوى ${lvl}` : `Level ${lvl}`}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedSemesterId}
                  onChange={(e) => setSelectedSemesterId(Number(e.target.value))}
                  className="px-3 py-2 border rounded-lg text-sm"
                >
                  <option value={1}>{isAr ? 'الفصل الأول' : 'Semester 1'}</option>
                  <option value={2}>{isAr ? 'الفصل الثاني' : 'Semester 2'}</option>
                </select>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EntryCategory)}
                  className="px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="courses">{isAr ? 'المقررات' : 'Courses'}</option>
                  <option value="faculty">{isAr ? 'أعضاء هيئة التدريس' : 'Faculty'}</option>
                  <option value="students">{isAr ? 'الطلاب' : 'Students'}</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  value={entryInput}
                  onChange={(e) => setEntryInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addSingleEntry()}
                  placeholder={isAr ? 'أدخل عنصرًا جديدًا...' : 'Enter new item...'}
                  className="flex-1 px-3 py-2 border rounded-lg text-sm"
                />
                <button
                  onClick={addSingleEntry}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold"
                >
                  {isAr ? 'إضافة' : 'Add'}
                </button>
              </div>

              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                  placeholder={isAr ? 'إضافة جماعية (كل سطر عنصر)...' : 'Bulk add (one item per line)...'}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
                <button
                  onClick={addBulkEntries}
                  className="px-3 py-1.5 bg-slate-800 text-white rounded-lg text-xs font-semibold"
                >
                  {isAr ? 'إضافة الأسطر' : 'Add Lines'}
                </button>
              </div>

              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'بحث في القائمة الحالية...' : 'Search current list...'}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />

              <ul className="divide-y border rounded-lg">
                {filteredItems.length === 0 ? (
                  <li className="p-4 text-center text-sm text-slate-400">
                    {isAr ? 'لا توجد عناصر مسجلة في هذا النطاق بعد.' : 'No items in this scope yet.'}
                  </li>
                ) : (
                  filteredItems.map((item, idx) => (
                    <li key={`${item}-${idx}`} className="p-2.5 text-sm flex justify-between items-center">
                      <span>{item}</span>
                      <span className="text-xs text-slate-400">#{idx + 1}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </section>
        )}

        {/* Tab 2: Lectures & Attendance */}
        {activeTab === 'courses-attendance' && (
          <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <h2 className="font-bold text-base">{isAr ? 'المحاضرات والحضور حسب المستوى' : 'Lectures & Attendance'}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                value={selectedLevelId}
                onChange={(e) => setSelectedLevelId(e.target.value)}
                className="px-3 py-2 border rounded-lg text-sm"
              >
                {levels.length === 0 && <option value="">{isAr ? 'لا توجد مستويات من الخادم' : 'No levels'}</option>}
                {levels.map((lvl: any) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.nameAr || lvl.nameEn || `Level ${lvl.levelNumber || lvl.id}`}
                  </option>
                ))}
              </select>
              <input
                value={attendanceNotes}
                onChange={(e) => setAttendanceNotes(e.target.value)}
                className="px-3 py-2 border rounded-lg text-sm"
                placeholder={isAr ? 'ملاحظات الحضور' : 'Attendance notes'}
              />
              <button
                onClick={handleRecordAttendance}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold"
              >
                {isAr ? 'تسجيل الحضور' : 'Record Attendance'}
              </button>
            </div>

            <div className="border rounded-lg overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="p-3">{isAr ? 'المحاضرة' : 'Lecture'}</th>
                    <th className="p-3">{isAr ? 'الحالة' : 'Status'}</th>
                    <th className="p-3">{isAr ? 'التاريخ' : 'Date'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {lectures.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-4 text-center text-slate-400">
                        {isAr ? 'لا توجد محاضرات معروضة لهذا المستوى.' : 'No lectures for this level.'}
                      </td>
                    </tr>
                  ) : (
                    lectures.map((lec: any, i: number) => (
                      <tr key={lec.id || i}>
                        <td className="p-3">{lec.title || lec.nameAr || `Lecture #${i + 1}`}</td>
                        <td className="p-3">{lec.status || 'SCHEDULED'}</td>
                        <td className="p-3 text-xs text-slate-500">{lec.createdAt || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 3: Users, Permissions & Devices */}
        {activeTab === 'users-access' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <h2 className="font-bold text-base">{isAr ? 'المستخدمون وحالات الاعتماد' : 'Users & Approval Status'}</h2>
              <div className="divide-y border rounded-lg">
                {users.length === 0 ? (
                  <div className="p-4 text-sm text-slate-400">
                    {isAr ? 'سجّل الدخول لعرض المستخدمين من /users.' : 'Sign in to load users.'}
                  </div>
                ) : (
                  users.map((u: any) => (
                    <div key={u.id} className="p-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div>
                        <div className="font-semibold">{u.fullNameAr || u.universityId}</div>
                        <div className="text-xs text-slate-500">
                          {u.universityId} • {u.role} • {u.approvalStatus}
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleUpdateUserStatus(u.id, 'ACTIVE')}
                          className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-medium"
                        >
                          {isAr ? 'تفعيل' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleUpdateUserStatus(u.id, 'SUSPENDED')}
                          className="px-2.5 py-1 rounded bg-rose-100 text-rose-800 text-xs font-medium"
                        >
                          {isAr ? 'تعليق' : 'Suspend'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <h2 className="font-bold text-base">{isAr ? 'الصلاحيات وإلغاء الأجهزة' : 'Permissions & Device Revoke'}</h2>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">
                  {isAr ? 'تعديل صلاحيات مستخدم' : 'Edit User Permissions'}
                </label>
                <select
                  value={selectedUserId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedUserId(id);
                    const found = users.find((x) => x.id === id);
                    setSelectedUserPerms(found?.permissions || []);
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {users.map((u: any) => (
                    <option key={u.id} value={u.id}>
                      {u.fullNameAr || u.universityId} ({u.role})
                    </option>
                  ))}
                </select>

                <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-1 text-xs">
                  {(permissionsCatalog || []).map((p: any, idx: number) => {
                    const code = typeof p === 'string' ? p : p.code || p.name || `PERM_${idx}`;
                    const checked = selectedUserPerms.includes(code);
                    return (
                      <label key={code} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedUserPerms((prev) =>
                              e.target.checked ? [...prev, code] : prev.filter((c) => c !== code),
                            )
                          }
                        />
                        <span>{code}</span>
                      </label>
                    );
                  })}
                </div>

                <button
                  onClick={handleSavePermissions}
                  className="w-full py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold"
                >
                  {isAr ? 'حفظ الصلاحيات' : 'Save Permissions'}
                </button>
              </div>

              <div className="space-y-2 pt-3 border-t">
                <label className="block text-xs font-semibold text-slate-600">
                  {isAr ? 'إلغاء جهاز مرتبط (Device ID)' : 'Revoke Linked Device'}
                </label>
                <div className="flex gap-2">
                  <input
                    value={deviceIdToRevoke}
                    onChange={(e) => setDeviceIdToRevoke(e.target.value)}
                    placeholder="device-uuid"
                    className="flex-1 px-3 py-2 border rounded-lg text-sm"
                  />
                  <button
                    onClick={handleRevokeDevice}
                    className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold"
                  >
                    {isAr ? 'إلغاء' : 'Revoke'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tab 4: Reports & Audit Logs */}
        {activeTab === 'reports-audit' && (
          <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <h2 className="font-bold text-base">{isAr ? 'المؤشرات وسجل التدقيق' : 'Overview & Audit Logs'}</h2>
            {overview && (
              <pre className="p-3 rounded-lg bg-slate-900 text-emerald-300 text-xs overflow-x-auto">
                {JSON.stringify(overview, null, 2)}
              </pre>
            )}
            <div className="border rounded-lg overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="p-3">{isAr ? 'الإجراء' : 'Action'}</th>
                    <th className="p-3">{isAr ? 'الكيان' : 'Entity'}</th>
                    <th className="p-3">{isAr ? 'المعرّف' : 'Entity ID'}</th>
                    <th className="p-3">{isAr ? 'الوقت' : 'Time'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-slate-400">
                        {isAr ? 'لا توجد سجلات تدقيق معروضة.' : 'No audit logs to display.'}
                      </td>
                    </tr>
                  ) : (
                    auditLogs.slice(0, 30).map((log: any, idx: number) => (
                      <tr key={log.id || idx}>
                        <td className="p-3 font-medium">{log.action}</td>
                        <td className="p-3">{log.entity}</td>
                        <td className="p-3 font-mono text-xs">{log.entityId || '-'}</td>
                        <td className="p-3 text-xs text-slate-500">{log.createdAt || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 5: Export */}
        {activeTab === 'export' && (
          <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <h2 className="font-bold text-base">{isAr ? 'تصدير بيانات اللوحة' : 'Export Dashboard Data'}</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => exportAsJson('ust-by-bah-dashboard', exportPayload)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                JSON
              </button>
              <button
                onClick={() => exportAsCsv('ust-by-bah-dashboard', filteredItems)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold"
              >
                CSV
              </button>
              <button
                onClick={() => exportAsExcel('ust-by-bah-dashboard', filteredItems)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold"
              >
                Excel
              </button>
              <button
                onClick={() => exportAsWord('ust-by-bah-dashboard', filteredItems)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
              >
                Word
              </button>
              <button
                onClick={() => exportAsPdf('ust-by-bah-dashboard', filteredItems)}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold"
              >
                PDF
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
