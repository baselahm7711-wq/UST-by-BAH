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
  collegeCode: string;
  collegeNameAr: string;
  collegeNameEn: string;
  startDate: string;
  endDate: string;
  semesters: SemesterConfig[];
  departments: DepartmentConfig[];
}

export const INITIAL_UST_CONFIG: AcademicYearConfig = {
  academicYear: '2023-2024',
  collegeCode: 'CMHS',
  collegeNameAr: 'كلية الطب والعلوم الصحية',
  collegeNameEn: 'College of Medicine and Health Sciences',
  startDate: '',
  endDate: '',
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
      levels: [1, 2, 3, 4, 5],
    },
    {
      code: 'PHARM',
      nameAr: 'الصيدلة',
      nameEn: 'Pharmacy',
      levels: [1, 2, 3, 4, 5],
    },
    {
      code: 'MLS',
      nameAr: 'المختبرات الطبية',
      nameEn: 'Medical Laboratories',
      levels: [1, 2, 3, 4, 5],
    },
    {
      code: 'NURS',
      nameAr: 'التمريض',
      nameEn: 'Nursing',
      levels: [1, 2, 3, 4, 5],
    },
    {
      code: 'DENT',
      nameAr: 'طب وجراحة الأسنان',
      nameEn: 'Dental Medicine and Surgery',
      levels: [1, 2, 3, 4, 5],
    },
    {
      code: 'HS',
      nameAr: 'العلوم الصحية',
      nameEn: 'Health Sciences',
      levels: [1, 2, 3, 4, 5],
    },
  ],
};
