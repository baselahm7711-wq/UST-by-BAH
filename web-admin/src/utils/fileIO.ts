import { AcademicYearConfig } from '../data/cmhsStructure';

export interface ScopeEntries {
  courses: string[];
  faculty: string[];
  students: string[];
}

export interface PersistedState {
  config: AcademicYearConfig;
  scopeStore: Record<string, ScopeEntries>;
}

const EMPTY_SCOPE: ScopeEntries = {
  courses: [],
  faculty: [],
  students: [],
};

function triggerDownload(content: BlobPart, mimeType: string, filename: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseScopeKey(scopeKey: string) {
  const parts = scopeKey.split('__');
  return {
    year: parts[0] || '2023-2024',
    semester: parts[1] || 'S1',
    dept: parts[2] || 'MED',
    level: parts[3] || 'L1',
  };
}

export function exportAsJson(state: PersistedState, baseName: string) {
  triggerDownload(
    JSON.stringify(state, null, 2),
    'application/json;charset=utf-8',
    `${baseName}.json`
  );
}

export function exportAsCsv(state: PersistedState, baseName: string) {
  const rows: string[] = ['AcademicYear,Semester,Department,Level,Category,Item'];
  Object.entries(state.scopeStore).forEach(([key, entries]) => {
    const meta = parseScopeKey(key);
    (['courses', 'faculty', 'students'] as const).forEach((cat) => {
      (entries[cat] || []).forEach((item) => {
        const safe = `"${String(item).replace(/"/g, '""')}"`;
        rows.push(`${meta.year},${meta.semester},${meta.dept},${meta.level},${cat},${safe}`);
      });
    });
  });
  triggerDownload('\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8', `${baseName}.csv`);
}

export function exportAsExcel(state: PersistedState, baseName: string) {
  let tableRows =
    '<tr><th>Academic Year</th><th>Semester</th><th>Department</th><th>Level</th><th>Category</th><th>Item</th></tr>';
  Object.entries(state.scopeStore).forEach(([key, entries]) => {
    const meta = parseScopeKey(key);
    (['courses', 'faculty', 'students'] as const).forEach((cat) => {
      (entries[cat] || []).forEach((item) => {
        tableRows += `<tr><td>${escapeHtml(meta.year)}</td><td>${escapeHtml(meta.semester)}</td><td>${escapeHtml(meta.dept)}</td><td>${escapeHtml(meta.level)}</td><td>${cat}</td><td>${escapeHtml(item)}</td></tr>`;
      });
    });
  });

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head><meta charset="UTF-8"></head>
    <body><table border="1">${tableRows}</table></body>
    </html>
  `;
  triggerDownload(html, 'application/vnd.ms-excel;charset=utf-8', `${baseName}.xls`);
}

export function exportAsWord(state: PersistedState, baseName: string) {
  let bodyHtml = `
    <h1 style="color:#0F2C59;">UST by BAH — ${escapeHtml(state.config.academicYear)}</h1>
    <p>${escapeHtml(state.config.collegeNameAr)} (${state.config.collegeCode})</p>
  `;

  Object.entries(state.scopeStore).forEach(([key, entries]) => {
    const meta = parseScopeKey(key);
    bodyHtml += `<h3 style="color:#00A896;">${escapeHtml(meta.dept)} | ${escapeHtml(meta.level)} | ${escapeHtml(meta.semester)}</h3>`;
    (['courses', 'faculty', 'students'] as const).forEach((cat) => {
      const list = entries[cat] || [];
      bodyHtml += `<strong>${cat}:</strong><ul>`;
      if (list.length === 0) {
        bodyHtml += `<li>-</li>`;
      } else {
        list.forEach((item) => {
          bodyHtml += `<li>${escapeHtml(item)}</li>`;
        });
      }
      bodyHtml += `</ul>`;
    });
  });

  const docHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
    <head><meta charset="UTF-8"></head>
    <body style="font-family:Arial,sans-serif;">${bodyHtml}</body>
    </html>
  `;
  triggerDownload('\uFEFF' + docHtml, 'application/msword;charset=utf-8', `${baseName}.doc`);
}

export function exportAsPdf(state: PersistedState) {
  let sectionsHtml = '';
  Object.entries(state.scopeStore).forEach(([key, entries]) => {
    const meta = parseScopeKey(key);
    sectionsHtml += `
      <div style="margin-bottom:16px;padding:12px;border:1px solid #cbd5e1;border-radius:8px;">
        <h3 style="margin:0 0 8px 0;color:#0F2C59;">${escapeHtml(meta.dept)} — ${escapeHtml(meta.level)} (${escapeHtml(meta.semester)})</h3>
        <p><strong>Courses:</strong> ${escapeHtml((entries.courses || []).join(', ') || '-')}</p>
        <p><strong>Faculty:</strong> ${escapeHtml((entries.faculty || []).join(', ') || '-')}</p>
        <p><strong>Students:</strong> ${escapeHtml((entries.students || []).join(', ') || '-')}</p>
      </div>
    `;
  });

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>UST by BAH Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
          header { border-bottom: 3px solid #00A896; padding-bottom: 12px; margin-bottom: 20px; }
          h1 { margin: 0; color: #0F2C59; }
        </style>
      </head>
      <body>
        <header>
          <h1>UST by BAH</h1>
          <div>${escapeHtml(state.config.collegeNameEn)} (${state.config.collegeCode}) — ${escapeHtml(state.config.academicYear)}</div>
        </header>
        ${sectionsHtml || '<p>No scope entries recorded yet.</p>'}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 250);
}

export async function importFromUploadedFile(
  file: File,
  currentState: PersistedState,
  defaultScopeKey: string
): Promise<PersistedState> {
  const lowerName = file.name.toLowerCase();
  const rawText = await file.text();

  if (lowerName.endsWith('.json')) {
    const parsed = JSON.parse(rawText) as Partial<PersistedState>;
    return {
      config: parsed.config ? { ...currentState.config, ...parsed.config } : currentState.config,
      scopeStore: parsed.scopeStore ? { ...currentState.scopeStore, ...parsed.scopeStore } : currentState.scopeStore,
    };
  }

  const nextStore: Record<string, ScopeEntries> = { ...currentState.scopeStore };
  const ensureScope = (k: string): ScopeEntries => {
    if (!nextStore[k]) nextStore[k] = { ...EMPTY_SCOPE, courses: [], faculty: [], students: [] };
    return nextStore[k];
  };

  if (lowerName.endsWith('.csv')) {
    const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    lines.forEach((line, idx) => {
      if (idx === 0 && line.toLowerCase().includes('category')) return;
      const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
      if (cols.length >= 6) {
        const [yr, sem, dept, lvl, cat, item] = cols;
        const key = `${yr || '2023-2024'}__${sem || 'S1'}__${dept || 'MED'}__${lvl || 'L1'}`;
        const target = ensureScope(key);
        const bucket = cat === 'faculty' || cat === 'students' ? cat : 'courses';
        if (item) target[bucket] = [...target[bucket], item];
      } else if (cols[0]) {
        const target = ensureScope(defaultScopeKey);
        target.courses = [...target.courses, cols[0]];
      }
    });
    return { ...currentState, scopeStore: nextStore };
  }

  const stripped = rawText
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');

  const lines = stripped
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('PK'));

  const target = ensureScope(defaultScopeKey);
  lines.forEach((line) => {
    target.courses = [...target.courses, line];
  });

  return { ...currentState, scopeStore: nextStore };
}
