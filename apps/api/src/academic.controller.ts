import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { PrismaService } from './prisma.service';
import { RequirePermissions } from './decorators';

class FacultyDto { @IsString() @MinLength(2) nameAr!:string; @IsString() @MinLength(2) nameEn!:string; }
class DepartmentDto { @IsString() facultyId!:string; @IsString() nameAr!:string; @IsString() nameEn!:string; }
class YearDto { @IsString() name!:string; }
class LevelDto { @IsString() departmentId!:string; @IsInt() @Min(1) number!:number; }
class SemesterDto {
  @IsString() academicYearId!:string; @IsString() levelId!:string;
  @IsInt() @Min(1) number!:number;
  @IsOptional() @IsString() startDate?:string;
  @IsOptional() @IsString() endDate?:string;
}
@Controller('academic')
export class AcademicController {
  constructor(private prisma:PrismaService) {}
  private async audit(req:any, action:string, entity:string, id:string) {
    await this.prisma.auditLog.create({data:{actorId:req.user.sub,action,entity,entityId:id,ipAddress:req.ip}});
  }
  @Get('faculties') @RequirePermissions('academics.manage')
  faculties(){return this.prisma.faculty.findMany({include:{departments:{include:{levels:true}}}});}
  @Post('faculties') @RequirePermissions('academics.manage')
  async createFaculty(@Body() dto:FacultyDto,@Req() req:any){const x=await this.prisma.faculty.create({data:dto});await this.audit(req,'FACULTY_CREATED','Faculty',x.id);return x;}
  @Get('departments') @RequirePermissions('academics.manage')
  departments(){return this.prisma.department.findMany({include:{faculty:true,levels:true}});}
  @Post('departments') @RequirePermissions('academics.manage')
  async createDepartment(@Body() dto:DepartmentDto,@Req() req:any){const x=await this.prisma.department.create({data:dto});await this.audit(req,'DEPARTMENT_CREATED','Department',x.id);return x;}
  @Get('years') @RequirePermissions('academics.manage')
  years(){return this.prisma.academicYear.findMany({include:{semesters:true}});}
  @Post('years') @RequirePermissions('academics.manage')
  async createYear(@Body() dto:YearDto,@Req() req:any){const x=await this.prisma.academicYear.create({data:dto});await this.audit(req,'ACADEMIC_YEAR_CREATED','AcademicYear',x.id);return x;}
  @Get('levels') @RequirePermissions('academics.manage')
  levels(){return this.prisma.level.findMany({include:{department:true,semesters:true}});}
  @Post('levels') @RequirePermissions('academics.manage')
  async createLevel(@Body() dto:LevelDto,@Req() req:any){const x=await this.prisma.level.create({data:dto});await this.audit(req,'LEVEL_CREATED','Level',x.id);return x;}
  @Get('semesters') @RequirePermissions('academics.manage')
  semesters(){return this.prisma.semester.findMany({include:{academicYear:true,level:{include:{department:true}}}});}
  @Post('semesters') @RequirePermissions('academics.manage')
  async createSemester(@Body() dto:SemesterDto,@Req() req:any){const x=await this.prisma.semester.create({data:{academicYearId:dto.academicYearId,levelId:dto.levelId,number:dto.number,startDate:dto.startDate?new Date(dto.startDate):null,endDate:dto.endDate?new Date(dto.endDate):null}});await this.audit(req,'SEMESTER_CREATED','Semester',x.id);return x;}
}
