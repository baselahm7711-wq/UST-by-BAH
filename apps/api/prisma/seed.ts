import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
  const email = process.env.OWNER_EMAIL;
  const password = process.env.OWNER_PASSWORD;
  if (!email || !password || password.length < 12) throw new Error('Set OWNER_EMAIL and OWNER_PASSWORD (12+ chars) in .env');
  const permissions = ['users.read','users.create','users.update','users.disable','roles.manage','academics.manage','attendance.manage','lectures.review','reports.read','audit.read'];
  for (const key of permissions) await prisma.permission.upsert({where:{key}, update:{}, create:{key}});
  const role = await prisma.role.upsert({where:{name:'SUPER_ADMIN'}, update:{}, create:{name:'SUPER_ADMIN',description:'Primary system owner'}});
  for (const permission of await prisma.permission.findMany()) await prisma.rolePermission.upsert({where:{roleId_permissionId:{roleId:role.id,permissionId:permission.id}}, update:{}, create:{roleId:role.id,permissionId:permission.id}});
  const user = await prisma.user.upsert({where:{email}, update:{}, create:{email,fullName:process.env.OWNER_NAME || 'System Owner',passwordHash:await bcrypt.hash(password,12)}});
  await prisma.userRole.upsert({where:{userId_roleId:{userId:user.id,roleId:role.id}},update:{},create:{userId:user.id,roleId:role.id}});
  const year = await prisma.academicYear.upsert({where:{name:'2023–2024'},update:{},create:{name:'2023–2024'}});
  let faculty = await prisma.faculty.findFirst({ where: { nameEn: "Faculty of Medicine and Health Sciences" } });
if (!faculty) {
  faculty = await prisma.faculty.create({ data: { nameAr: "كلية الطب والعلوم الصحية", nameEn: "Faculty of Medicine and Health Sciences" } });
} else {
  faculty = await prisma.faculty.update({ where: { id: faculty.id }, data: { nameAr: "كلية الطب والعلوم الصحية" } });
}
  const departments = [
    ['الطب البشري','Human Medicine'],['الصيدلة','Pharmacy'],['المختبرات الطبية','Medical Laboratories'],
    ['التمريض','Nursing'],['طب وجراحة الأسنان','Dentistry'],['العلوم الصحية','Health Sciences']
  ];
  for (const [nameAr,nameEn] of departments) {
    const dept = await prisma.department.upsert({where:{facultyId_nameEn:{facultyId:faculty.id,nameEn}},update:{nameAr},create:{facultyId:faculty.id,nameAr,nameEn}});
    for (let n=1;n<=5;n++) {
      const level = await prisma.level.upsert({where:{departmentId_number:{departmentId:dept.id,number:n}},update:{},create:{departmentId:dept.id,number:n}});
      // Academic year and semesters are created below, with no dates.
      for (let s=1;s<=2;s++) {
        await prisma.semester.upsert({where:{academicYearId_levelId_number:{academicYearId:year.id,levelId:level.id,number:s}},update:{},create:{academicYearId:year.id,levelId:level.id,number:s,startDate:null,endDate:null}});
      }
    }
  }
  console.log('Bootstrap complete. Owner:', email);
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());
