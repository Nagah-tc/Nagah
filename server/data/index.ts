import { BaseRepository } from './base';
import { adminDb } from '../firebaseAdmin';
import { 
  Trainee, Branch, Course, Group, Trainer, AttendanceRecord, Payment, Expense,
  Exam, ExamQuestion, ExamResult, PointRule, PointTransaction, SystemSettings,
  Certificate, CertificateTemplate, User, AuditLog
} from '../../src/types';

export const TraineeRepo = new BaseRepository<Trainee>('trainees');
export const BranchRepo = new BaseRepository<Branch>('branches');
export const CourseRepo = new BaseRepository<Course>('courses');
export const GroupRepo = new BaseRepository<Group>('groups');
export const TrainerRepo = new BaseRepository<Trainer>('trainers');

export class AttendanceRepository extends BaseRepository<AttendanceRecord> {
  constructor() {
    super('attendance');
  }

  async getByTraineeId(traineeId: string): Promise<AttendanceRecord[]> {
    return this.query([{ field: 'traineeId', operator: '==', value: traineeId }]);
  }

  async getByGroupAndDate(groupId: string, date: string): Promise<AttendanceRecord[]> {
    return this.query([
      { field: 'groupId', operator: '==', value: groupId },
      { field: 'date', operator: '==', value: date }
    ]);
  }

  async saveBatch(groupId: string, date: string, records: AttendanceRecord[]): Promise<number> {
    const existing = await this.getByGroupAndDate(groupId, date);
    const batch = adminDb.batch();
    
    for (const rec of existing) {
      batch.delete(adminDb.collection(this.collectionName).doc(rec.id));
    }

    for (const rec of records) {
      const docRef = adminDb.collection(this.collectionName).doc(rec.id);
      batch.set(docRef, rec);
    }

    await batch.commit();
    return records.length;
  }
}

export class PaymentRepository extends BaseRepository<Payment> {
  constructor() {
    super('payments');
  }

  async getByTraineeId(traineeId: string): Promise<Payment[]> {
    return this.query([{ field: 'traineeId', operator: '==', value: traineeId }]);
  }

  async getPendingProofs(): Promise<Payment[]> {
    return this.query([{ field: 'status', operator: '==', value: 'pending' }]);
  }
}

export class ExpenseRepository extends BaseRepository<Expense> {
  constructor() {
    super('expenses');
  }

  async getByBranch(branchId: string): Promise<Expense[]> {
    return this.query([{ field: 'branchId', operator: '==', value: branchId }]);
  }
}

export class ExamResultRepository extends BaseRepository<ExamResult> {
  constructor() {
    super('examResults');
  }

  async getByExamId(examId: string): Promise<ExamResult[]> {
    return this.query([{ field: 'examId', operator: '==', value: examId }]);
  }

  async getByTraineeId(traineeId: string): Promise<ExamResult[]> {
    return this.query([{ field: 'traineeId', operator: '==', value: traineeId }]);
  }
}

export class PointTransactionRepository extends BaseRepository<PointTransaction> {
  constructor() {
    super('pointTransactions');
  }

  async getByTraineeId(traineeId: string): Promise<PointTransaction[]> {
    return this.query([{ field: 'traineeId', operator: '==', value: traineeId }]);
  }
}

export class SettingRepository extends BaseRepository<any> {
  constructor() {
    super('settings');
  }

  async getGeneralSettings(): Promise<SystemSettings | null> {
    return this.getById('general');
  }

  async saveGeneralSettings(settings: Partial<SystemSettings>): Promise<SystemSettings> {
    const existing = await this.getGeneralSettings() || {} as SystemSettings;
    const merged = { ...existing, ...settings, id: 'general' };
    return this.create('general', merged);
  }
}

export const AttendanceRepo = new AttendanceRepository();
export const PaymentRepo = new PaymentRepository();
export const ExpenseRepo = new ExpenseRepository();
export const ExamRepo = new BaseRepository<Exam>('exams');
export const ExamQuestionRepo = new BaseRepository<ExamQuestion>('questions');
export const ExamResultRepo = new ExamResultRepository();
export const PointRuleRepo = new BaseRepository<PointRule>('pointRules');
export const PointTransactionRepo = new PointTransactionRepository();
export const SettingRepo = new SettingRepository();
export const CertificateRepo = new BaseRepository<Certificate>('certificates');
export const CertificateTemplateRepo = new BaseRepository<CertificateTemplate>('certificateTemplates');
export const UserRepo = new BaseRepository<User>('users');
export const AuditLogRepo = new BaseRepository<AuditLog>('auditLogs');


