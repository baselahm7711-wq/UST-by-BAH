export interface DepartmentItem {
  code: string;
  nameAr: string;
  nameEn: string;
  levels: number[];
}

export interface SemesterItem {
  id: number;
  nameAr: string;
  nameEn: string;
  startDate: string;
  endDate: string;
}

export interface AcademicYearConfig {
  academicYear: string;
  startDate: string;
  endDate: string;
  semesters: SemesterItem[];
  collegeCode: 'CMHS';
  collegeNameAr: string;
  collegeNameEn: string;
  departments: DepartmentItem[];
}

const LEVELS = [1, 2, 3, 4, 5];

export const INITIAL_UST_CONFIG: AcademicYearConfig = {
  academicYear: '2023-2024',
  startDate: '',
  endDate: '',
  semesters: [
    { id: 1, nameAr: 'الفصل الدراسي الأول', nameEn: 'First Semester', startDate: '', endDate: '' },
    { id: 2, nameAr: 'الفصل الدراسي الثاني', nameEn: 'Second Semester', startDate: '', endDate: '' },
  ],
  collegeCode: 'CMHS',
  collegeNameAr: 'كلية الطب والعلوم الصحية',
  collegeNameEn: 'College of Medicine and Health Sciences',
  departments: [
    { code: 'MED', nameAr: 'الطب البشري', nameEn: 'Human Medicine', levels: LEVELS },
    { code: 'PHARM', nameAr: 'الصيدلة', nameEn: 'Pharmacy', levels: LEVELS },
    { code: 'MLS', nameAr: 'المختبرات الطبية', nameEn: 'Medical Laboratories', levels: LEVELS },
    { code: 'NURS', nameAr: 'التمريض', nameEn: 'Nursing', levels: LEVELS },
    { code: 'DENT', nameAr: 'طب وجراحة الأسنان', nameEn: 'Dental Medicine and Surgery', levels: LEVELS },
    { code: 'HS', nameAr: 'العلوم الصحية', nameEn: 'Health Sciences', levels: LEVELS },
  ],
};
