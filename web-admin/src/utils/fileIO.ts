import { AcademicYearConfig, INITIAL_UST_CONFIG } from '../data/cmhsStructure';

export interface ScopeEntries {
  courses: string[];
  faculty: string[];
  students: string[];
}

export interface PersistedState {
  config: AcademicYearConfig;
  scopeStore: Record<string, ScopeEntries>;
}

const normalizeList = (raw: unknown): string[] => {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    const val = String(item ?? '').trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(val);
    }
  }
  return result;
};

export const sanitizeScopeEntries = (raw: unknown): ScopeEntries => {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    courses: normalizeList(obj.courses),
    faculty: normalizeList(obj.faculty),
    students: normalizeList(obj.students),
  };
};

export const sanitizePersistedState = (
  raw: unknown,
  fallbackConfig: AcademicYearConfig = INITIAL_UST_CONFIG
): PersistedState => {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawConfig = obj.config && typeof obj.config === 'object' ? (obj.config as Partial<AcademicYearConfig>) : {};
  const config: AcademicYearConfig = {
    ...fallbackConfig,
    ...rawConfig,
    semesters: Array.isArray(rawConfig.semesters) && rawConfig.semesters.length > 0
      ? rawConfig.semesters
      : fallbackConfig.semesters,
    departments: Array.isArray(rawConfig.departments) && rawConfig.departments.length > 0
      ? rawConfig.departments
      : fallbackConfig.departments,
  };

  const scopeStore: Record<string, ScopeEntries> = {};
  if (obj.scopeStore && typeof obj.scopeStore === 'object') {
    for (const [k, v] of Object.entries(obj.scopeStore as Record<string, unknown>)) {
      const cleanKey = String(k).trim();
      if (cleanKey) {
        scopeStore[cleanKey] = sanitizeScopeEntries(v);
      }
    }
  }

  return { config, scopeStore };
};

const triggerDownload = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const exportAsJson = (state: PersistedState, baseName: string) => {
  triggerDownload(JSON.stringify(state, null, 2), `${baseName}.json`, 'application/json;charset=utf-8');
};

const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

export const exportAsCsv = (state: PersistedState, baseName: string) => {
  const rows: string[] = ['Scope,Category,Item'];
  for (const [scopeKey, entries] of Object.entries(state.scopeStore)) {
    for (const cat of ['courses', 'faculty', 'students'] as const) {
      for (const item of entries[cat] || []) {
        rows.push([escapeCsv(scopeKey), escapeCsv(cat), escapeCsv(item)].join(','));
      }
    }
  }
  triggerDownload(`\uFEFF${rows.join('\n')}`, `${baseName}.csv`, 'text/csv;charset=utf-8');
};

export const exportAsExcel = (state: PersistedState, baseName: string) => {
  const sections = Object.entries(state.scopeStore)
    .map(([scopeKey, entries]) => {
      const itemsHtml = (['courses', 'faculty', 'students'] as const)
        .map(
          (cat) =>
            `<tr><td>${scopeKey}</td><td>${cat}</td><td>${(entries[cat] || []).join(' | ')}</td></tr>`
        )
        .join('');
      return itemsHtml;
    })
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <thead><tr><th>Scope</th><th>Category</th><th>Items</th></tr></thead>
          <tbody>${sections || '<tr><td colspan="3">No records</td></tr>'}</tbody>
        </table>
      </body>
    </html>`;
  triggerDownload(`\uFEFF${html}`, `${baseName}.xls`, 'application/vnd.ms-excel;charset=utf-8');
};

export const exportAsWord = (state: PersistedState, baseName: string) => {
  const bodyBlocks = Object.entries(state.scopeStore)
    .map(([scopeKey, entries]) => {
      return `
        <h3>${scopeKey}</h3>
        <p><strong>Courses:</strong> ${(entries.courses || []).join(', ') || '-'}</p>
        <p><strong>Faculty:</strong> ${(entries.faculty || []).join(', ') || '-'}</p>
        <p><strong>Students:</strong> ${(entries.students || []).join(', ') || '-'}</p>
      `;
    })
    .join('');

  const docHtml = `
    <html xmlns:w="urn:schemas-microsoft-com:office:word">
      <head><meta charset="UTF-8" /><title>UST by BAH</title></head>
      <body>
        <h1>UST by BAH — ${state.config.academicYear}</h1>
        ${bodyBlocks || '<p>No scope records available.</p>'}
      </body>
    </html>`;
  triggerDownload(`\uFEFF${docHtml}`, `${baseName}.doc`, 'application/msword;charset=utf-8');
};

export const exportAsPdf = (state: PersistedState) => {
  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) return;
  const blocks = Object.entries(state.scopeStore)
    .map(
      ([scopeKey, entries]) => `
      <div style="margin-bottom:16px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;">
        <h3 style="margin:0 0 6px 0;color:#0F2C59;">${scopeKey}</h3>
        <p style="margin:2px 0;"><strong>Courses:</strong> ${(entries.courses || []).join(', ') || '-'}</p>
        <p style="margin:2px 0;"><strong>Faculty:</strong> ${(entries.faculty || []).join(', ') || '-'}</p>
        <p style="margin:2px 0;"><strong>Students:</strong> ${(entries.students || []).join(', ') || '-'}</p>
      </div>`
    )
    .join('');

  printWindow.document.write(`
    <html>
      <head><meta charset="UTF-8" /><title>UST by BAH Report</title></head>
      <body style="font-family:sans-serif;padding:24px;">
        <h1 style="color:#0F2C59;border-bottom:3px solid #00A896;padding-bottom:8px;">UST by BAH (${state.config.academicYear})</h1>
        ${blocks || '<p>No records available.</p>'}
      </body>
    </html>`);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
};

export const importFromUploadedFile = async (
  file: File,
  currentState: PersistedState,
  activeScopeKey: string
): Promise<PersistedState> => {
  const text = await file.text();
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.json')) {
    const parsed = JSON.parse(text);
    return sanitizePersistedState(parsed, currentState.config);
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const nextStore: Record<string, ScopeEntries> = { ...currentState.scopeStore };
  const existing = sanitizeScopeEntries(nextStore[activeScopeKey]);
  nextStore[activeScopeKey] = {
    ...existing,
    courses: sanitizeScopeEntries({ courses: [...existing.courses, ...lines] }).courses,
  };

  return {
    config: currentState.config,
    scopeStore: nextStore,
  };
};
cd ~/UST-by-BAH/web-admin && cat << 'EOF' > src/data/cmhsStructure.ts
export interface SemesterConfig {
  id: number;
  nameAr: string;
  nameEn: string;
  startDate: string;
  endDate: string;
}

export interface DepartmentConfig {
  code: string;
  nameAr: string;
  nameEn: string;
  levels: number[];
}

export interface AcademicYearConfig {
  academicYear: string;
  startDate: string;
  endDate: string;
  collegeCode: string;
  collegeNameAr: string;
  collegeNameEn: string;
  semesters: SemesterConfig[];
  departments: DepartmentConfig[];
}

const LEVELS_1_TO_5 = [1, 2, 3, 4, 5];

export const INITIAL_UST_CONFIG: AcademicYearConfig = {
  academicYear: '2023-2024',
  startDate: '',
  endDate: '',
  collegeCode: 'CMHS',
  collegeNameAr: 'كلية الطب والعلوم الصحية',
  collegeNameEn: 'College of Medicine and Health Sciences',
  semesters: [
    {
      id: 1,
      nameAr: 'الفصل الدراسي الأول',
      nameEn: 'First Semester',
      startDate: '',
      endDate: '',
    },
    {
      id: 2,
      nameAr: 'الفصل الدراسي الثاني',
      nameEn: 'Second Semester',
      startDate: '',
      endDate: '',
    },
  ],
  departments: [
    {
      code: 'MED',
      nameAr: 'الطب البشري',
      nameEn: 'Human Medicine',
      levels: LEVELS_1_TO_5,
    },
    {
      code: 'PHARM',
      nameAr: 'الصيدلة',
      nameEn: 'Pharmacy',
      levels: LEVELS_1_TO_5,
    },
    {
      code: 'MLS',
      nameAr: 'المختبرات الطبية',
      nameEn: 'Medical Laboratories',
      levels: LEVELS_1_TO_5,
    },
    {
      code: 'NURS',
      nameAr: 'التمريض',
      nameEn: 'Nursing',
      levels: LEVELS_1_TO_5,
    },
    {
      code: 'DENT',
      nameAr: 'طب وجراحة الأسنان',
      nameEn: 'Dental Medicine and Surgery',
      levels: LEVELS_1_TO_5,
    },
    {
      code: 'HS',
      nameAr: 'العلوم الصحية',
      nameEn: 'Health Sciences',
      levels: LEVELS_1_TO_5,
    },
  ],
};
