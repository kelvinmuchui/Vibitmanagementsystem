import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { Models } from '../models/mongooseModels';
import { hashPasswordSync, isBcryptHash } from '../security/auth';
import { toCents } from '../utils/money';
import {
  seedUsers,
  seedVBITCourses,
  seedFinanceBankAccounts,
  seedFinanceLedgerCOA,
} from '../../serverSeedData';

export type CollectionKey =
  | 'users'
  | 'rolePermissions'
  | 'students'
  | 'admissions'
  | 'departments'
  | 'courses'
  | 'units'
  | 'teachers'
  | 'cohortEnrollments'
  | 'timetables'
  | 'courseNotes'
  | 'courseAssessments'
  | 'attendance'
  | 'examResults'
  | 'feeStructures'
  | 'feeInvoices'
  | 'paymentTransactions'
  | 'chartOfAccounts'
  | 'journalEntries'
  | 'bankAccounts'
  | 'bankReconciliations'
  | 'pettyCashVouchers'
  | 'pettyCashReplenishments'
  | 'supplierBills'
  | 'budgetAllocations'
  | 'fixedAssets'
  | 'staffMembers'
  | 'payrollRecords'
  | 'leaveRequests'
  | 'inventoryItems'
  | 'libraryBooks'
  | 'libraryBorrowings'
  | 'hostelRooms'
  | 'nurseryBatches'
  | 'agriFarmRecords'
  | 'cuppingRecords'
  | 'notifications'
  | 'messageLogs'
  | 'auditLogs'
  | 'storedDocuments'
  | 'fieldReports'
  | 'userDocuments';

const MODEL_MAP: Record<CollectionKey, mongoose.Model<any>> = {
  users: Models.User,
  rolePermissions: Models.RolePermission,
  students: Models.Student,
  admissions: Models.Admission,
  departments: Models.Department,
  courses: Models.Course,
  units: Models.Unit,
  teachers: Models.Teacher,
  cohortEnrollments: Models.CohortEnrollment,
  timetables: Models.Timetable,
  courseNotes: Models.CourseNote,
  courseAssessments: Models.CourseAssessment,
  attendance: Models.Attendance,
  examResults: Models.ExamResult,
  feeStructures: Models.FeeStructure,
  feeInvoices: Models.FeeInvoice,
  paymentTransactions: Models.PaymentTransaction,
  chartOfAccounts: Models.ChartOfAccount,
  journalEntries: Models.JournalEntry,
  bankAccounts: Models.BankAccount,
  bankReconciliations: Models.BankReconciliation,
  pettyCashVouchers: Models.PettyCashVoucher,
  pettyCashReplenishments: Models.PettyCashReplenishment,
  supplierBills: Models.SupplierBill,
  budgetAllocations: Models.BudgetAllocation,
  fixedAssets: Models.FixedAsset,
  staffMembers: Models.StaffMember,
  payrollRecords: Models.PayrollRecord,
  leaveRequests: Models.LeaveRequest,
  inventoryItems: Models.InventoryItem,
  libraryBooks: Models.LibraryBook,
  libraryBorrowings: Models.LibraryBorrowing,
  hostelRooms: Models.HostelRoom,
  nurseryBatches: Models.NurseryBatch,
  agriFarmRecords: Models.AgriFarmRecord,
  cuppingRecords: Models.CuppingRecord,
  notifications: Models.Notification,
  messageLogs: Models.MessageLog,
  auditLogs: Models.AuditLog,
  storedDocuments: Models.StoredDocument,
  fieldReports: Models.FieldReport,
  userDocuments: Models.UserDocument,
};

type StoreData = Record<CollectionKey, any[]> & {
  meta: {
    schemaVersion: number;
    migratedFromLegacyAt?: string;
    lastUpdatedAt: string;
  };
};

function createEmptyStore(): StoreData {
  return {
    users: [],
    rolePermissions: [],
    students: [],
    admissions: [],
    departments: [],
    courses: [],
    units: [],
    teachers: [],
    cohortEnrollments: [],
    timetables: [],
    courseNotes: [],
    courseAssessments: [],
    attendance: [],
    examResults: [],
    feeStructures: [],
    feeInvoices: [],
    paymentTransactions: [],
    chartOfAccounts: [],
    journalEntries: [],
    bankAccounts: [],
    bankReconciliations: [],
    pettyCashVouchers: [],
    pettyCashReplenishments: [],
    supplierBills: [],
    budgetAllocations: [],
    fixedAssets: [],
    staffMembers: [],
    payrollRecords: [],
    leaveRequests: [],
    inventoryItems: [],
    libraryBooks: [],
    libraryBorrowings: [],
    hostelRooms: [],
    nurseryBatches: [],
    agriFarmRecords: [],
    cuppingRecords: [],
    notifications: [],
    messageLogs: [],
    auditLogs: [],
    storedDocuments: [],
    fieldReports: [],
    userDocuments: [],
    meta: {
      schemaVersion: 2,
      lastUpdatedAt: new Date().toISOString(),
    },
  };
}

class PersistenceService {
  private isMongo = false;
  private dbName = 'vatc_erp_local';
  private storeFilePath: string;
  private legacyFilePath: string;
  private diskStore: StoreData = createEmptyStore();
  private writeLock: Promise<void> = Promise.resolve();
  private initialized = false;

  constructor() {
    this.storeFilePath = path.join(env.dataDir, 'vatc_collections_db.json');
    this.legacyFilePath = path.join(env.dataDir, 'vbit_database_store.json');
  }

  public getStatus() {
    return {
      connected: this.isMongo,
      databaseName: this.dbName,
      storageType: this.isMongo
        ? 'MongoDB Atlas (Normalized Collections)'
        : 'Local Persistent Collections Engine',
      uriConfigured:
        !!env.mongodbUri &&
        !env.mongodbUri.includes('<username>') &&
        !env.mongodbUri.includes('<password>'),
      instructions: this.isMongo
        ? 'MongoDB Atlas is active with normalized collections and ACID-safe updates.'
        : 'Set MONGODB_URI in environment variables to link a live MongoDB Atlas cluster. Local atomic disk persistence is active.',
    };
  }

  public isMongoActive() {
    return this.isMongo;
  }

  private loadDiskStore() {
    try {
      if (fs.existsSync(this.storeFilePath)) {
        const raw = fs.readFileSync(this.storeFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const base = createEmptyStore();
          for (const key of Object.keys(MODEL_MAP) as CollectionKey[]) {
            if (Array.isArray(parsed[key])) {
              base[key] = parsed[key];
            }
          }
          if (parsed.meta) base.meta = { ...base.meta, ...parsed.meta };
          this.diskStore = base;
          return;
        }
      }
    } catch (err: any) {
      console.warn('[Persistence] Failed loading vatc_collections_db.json:', err.message);
    }
    this.diskStore = createEmptyStore();
  }

  private async flushDiskStore(): Promise<void> {
    this.writeLock = this.writeLock.then(async () => {
      try {
        this.diskStore.meta.lastUpdatedAt = new Date().toISOString();
        const tmpPath = `${this.storeFilePath}.tmp.${process.pid}`;
        fs.mkdirSync(path.dirname(this.storeFilePath), { recursive: true });
        fs.writeFileSync(tmpPath, JSON.stringify(this.diskStore, null, 2), 'utf8');
        fs.renameSync(tmpPath, this.storeFilePath);
      } catch (err: any) {
        console.error('[Persistence] Atomic disk write failed:', err.message);
      }
    });
    return this.writeLock;
  }

  public async init(): Promise<void> {
    if (this.initialized) return;

    this.loadDiskStore();

    if (
      env.mongodbUri &&
      !env.mongodbUri.includes('<username>') &&
      !env.mongodbUri.includes('<password>') &&
      !env.mongodbUri.includes('YOUR_')
    ) {
      try {
        await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 4000 });
        this.isMongo = true;
        this.dbName = mongoose.connection.name || 'vatc_erp_db';
        console.log(`[Persistence] Connected to MongoDB (${this.dbName})`);
      } catch (err: any) {
        this.isMongo = false;
        console.warn(`[Persistence] MongoDB unavailable (${err.message}); using atomic local collections store.`);
      }
    }

    await this.migrateFromLegacyIfNeeded();
    await this.ensureBaselineSeedData();
    this.initialized = true;
  }

  private async migrateFromLegacyIfNeeded(): Promise<void> {
    // Check if normalized store already has courses & users
    const existingUsersCount = await this.count('users');
    if (existingUsersCount > 0 && this.diskStore.meta.migratedFromLegacyAt) {
      return;
    }

    let legacyData: any = null;
    if (this.isMongo) {
      try {
        const legacyDoc = await Models.LegacyAppData.findOne({ key: 'vbit_global_dataset' }).lean();
        if (legacyDoc) legacyData = legacyDoc;
      } catch {
        // ignore
      }
    }
    if (!legacyData && fs.existsSync(this.legacyFilePath)) {
      try {
        legacyData = JSON.parse(fs.readFileSync(this.legacyFilePath, 'utf8'));
      } catch {
        // ignore
      }
    }

    if (legacyData && typeof legacyData === 'object') {
      const mapping: Array<[string, CollectionKey]> = [
        ['students', 'students'],
        ['admissions', 'admissions'],
        ['nurseryBatches', 'nurseryBatches'],
        ['cuppingRecords', 'cuppingRecords'],
        ['agriFarmRecords', 'agriFarmRecords'],
        ['feeInvoices', 'feeInvoices'],
        ['transactions', 'paymentTransactions'],
        ['attendance', 'attendance'],
        ['examResults', 'examResults'],
        ['auditLogs', 'auditLogs'],
        ['vbitCourses', 'courses'],
        ['teachers', 'teachers'],
        ['courseNotes', 'courseNotes'],
        ['courseAssessments', 'courseAssessments'],
      ];

      for (const [legacyKey, targetKey] of mapping) {
        const arr = legacyData[legacyKey];
        if (Array.isArray(arr) && arr.length > 0 && (await this.count(targetKey)) === 0) {
          for (const item of arr) {
            if (!item || typeof item !== 'object') continue;
            const id = item.id || `${targetKey}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            await this.upsert(targetKey, { id }, { ...item, id });
          }
        }
      }
      this.diskStore.meta.migratedFromLegacyAt = new Date().toISOString();
      await this.flushDiskStore();
    }
  }

  public async ensureBaselineSeedData(): Promise<void> {
    // 1. Seed Users (always bcrypt-hashed; never store plaintext!)
    const userCount = await this.count('users');
    if (userCount === 0) {
      for (let i = 0; i < seedUsers.length; i++) {
        const u = seedUsers[i];
        const vatcEmail = u.email.replace('@vbit.ac.ke', '@vatc.ac.ke');
        const id = `usr-seed-${i + 1}`;
        const passwordHash = isBcryptHash(u.password)
          ? u.password
          : hashPasswordSync(u.password);
        await this.upsert(
          'users',
          { email: u.email.toLowerCase() },
          {
            id,
            email: u.email.toLowerCase(),
            passwordHash,
            name: u.name,
            role: u.role,
            phone: u.phone,
            department: u.department,
            studentRegNo: u.studentRegNo ? u.studentRegNo.replace('VBIT/', 'VATC/') : '',
            status: u.status || 'Active',
            consentGiven: true,
            consentAt: new Date().toISOString(),
          }
        );
        // Also ensure @vatc.ac.ke alias exists cleanly for seamless transition
        if (vatcEmail !== u.email.toLowerCase()) {
          await this.upsert(
            'users',
            { email: vatcEmail },
            {
              id: `${id}-vatc`,
              email: vatcEmail,
              passwordHash,
              name: u.name,
              role: u.role,
              phone: u.phone,
              department: u.department,
              studentRegNo: u.studentRegNo ? u.studentRegNo.replace('VBIT/', 'VATC/') : '',
              status: u.status || 'Active',
              consentGiven: true,
              consentAt: new Date().toISOString(),
            }
          );
        }
      }
    }

    // 2. Seed Departments
    if ((await this.count('departments')) === 0) {
      const departments = [
        { id: 'dept-coffee', code: 'CT', name: 'Coffee Technology & Agronomy', headOfDepartment: 'Eng. Wanjiru Mwangi', description: 'Coffee agronomy, cupping, roasting, and wet/dry milling.' },
        { id: 'dept-agri', code: 'AB', name: 'Agribusiness & Co-operative Management', headOfDepartment: 'Ms Violet ChepKoech', description: 'Agricultural value chains, SACCO governance, and farm finance.' },
        { id: 'dept-hosp', code: 'HM', name: 'Barista & Beverage Mixology', headOfDepartment: 'Grace Ochieng', description: 'Specialty espresso extraction, mixology, and hospitality.' },
        { id: 'dept-ai', code: 'AI', name: 'Agri-Tech & AI Systems', headOfDepartment: 'Dr. Kelvin Muichu', description: 'Computer vision bean grading and precision agriculture.' },
      ];
      for (const d of departments) await this.upsert('departments', { id: d.id }, d);
    }

    // 3. Seed Courses
    if ((await this.count('courses')) === 0) {
      for (const c of seedVBITCourses) {
        await this.upsert('courses', { id: c.id }, {
          ...c,
          department: c.code === 'CCM' || c.code === 'DCM' || c.code === 'AGP'
            ? 'Agribusiness & Co-operative Management'
            : c.code === 'AIC'
            ? 'Agri-Tech & AI Systems'
            : c.code === 'BAR' || c.code === 'MC'
            ? 'Barista & Beverage Mixology'
            : 'Coffee Technology & Agronomy',
          cbetLevel: c.title.toLowerCase().includes('diploma')
            ? 'Level 6 (Diploma)'
            : 'Level 5 (Craft Certificate)',
        });
      }
    }

    // 4. Seed Chart of Accounts & Bank Accounts & Opening Balanced Journal Entries
    if ((await this.count('chartOfAccounts')) === 0) {
      // Seed clean CoA normalized with zero balances first, then post opening journals so CoA + Journal + BankAccounts are 100% derived & balanced!
      for (const acct of seedFinanceLedgerCOA) {
        await this.upsert(
          'chartOfAccounts',
          { code: acct.code },
          {
            id: `coa-${acct.code}`,
            code: acct.code,
            name: acct.name,
            class: acct.class,
            subCategory: acct.class,
            normalBalance: acct.normalBalance,
            debitsCents: 0,
            creditsCents: 0,
            debits: 0,
            credits: 0,
            isActive: true,
          }
        );
      }
      // Also ensure 1020 M-Pesa STK Paybill Float & 5130 Statutory Payroll Expenses exist
      const extraAccounts = [
        { code: '1020', name: 'Safaricom M-Pesa STK Paybill Float', class: 'Asset', normalBalance: 'Debit' },
        { code: '1520', name: 'Biological Assets (Coffee & Nursery)', class: 'Asset', normalBalance: 'Debit' },
        { code: '5130', name: 'Employer Statutory Contributions', class: 'Expense', normalBalance: 'Debit' },
      ];
      for (const extra of extraAccounts) {
        await this.upsert('chartOfAccounts', { code: extra.code }, {
          id: `coa-${extra.code}`,
          ...extra,
          subCategory: extra.class,
          debitsCents: 0,
          creditsCents: 0,
          debits: 0,
          credits: 0,
          isActive: true,
        });
      }
    }

    if ((await this.count('bankAccounts')) === 0) {
      for (const b of seedFinanceBankAccounts) {
        await this.upsert('bankAccounts', { id: b.id }, {
          ...b,
          openingBalanceCents: toCents(b.openingBalance),
          currentBalanceCents: toCents(b.openingBalance),
          currentBalance: b.openingBalance,
        });
      }
      // Add M-Pesa Paybill Float bank/channel account
      await this.upsert('bankAccounts', { id: 'MPESA-01' }, {
        id: 'MPESA-01',
        name: 'Safaricom M-Pesa Paybill Float',
        provider: 'Safaricom Daraja',
        accountNumber: env.mpesa.shortcode || '174379',
        glCode: '1020',
        openingBalance: 0,
        currentBalance: 0,
        openingBalanceCents: 0,
        currentBalanceCents: 0,
        isActive: true,
        type: 'MPesa',
      });
    }

    // Ledger starts clean at 0 balances; all entries are derived strictly from real posted journals.
    await this.recalculateLedgerBalances();
  }

  public async recalculateLedgerBalances(): Promise<void> {
    const accounts = await this.list('chartOfAccounts');
    const journals = await this.list('journalEntries', { status: 'posted' });
    const bankAccounts = await this.list('bankAccounts');

    const totals = new Map<string, { debitsCents: number; creditsCents: number }>();
    for (const acc of accounts) {
      totals.set(acc.code, { debitsCents: 0, creditsCents: 0 });
    }

    for (const je of journals) {
      for (const line of je.lines || []) {
        const entry = totals.get(line.accountCode) || { debitsCents: 0, creditsCents: 0 };
        entry.debitsCents += Math.round(line.debitCents || 0);
        entry.creditsCents += Math.round(line.creditCents || 0);
        totals.set(line.accountCode, entry);
      }
    }

    for (const acc of accounts) {
      const t = totals.get(acc.code) || { debitsCents: 0, creditsCents: 0 };
      await this.updateById('chartOfAccounts', acc.id, {
        debitsCents: t.debitsCents,
        creditsCents: t.creditsCents,
        debits: t.debitsCents / 100,
        credits: t.creditsCents / 100,
      });
    }

    for (const bank of bankAccounts) {
      const t = totals.get(bank.glCode) || { debitsCents: 0, creditsCents: 0 };
      const netCents = t.debitsCents - t.creditsCents;
      await this.updateById('bankAccounts', bank.id, {
        currentBalanceCents: netCents,
        currentBalance: netCents / 100,
      });
    }
  }

  public async list<T = any>(
    collection: CollectionKey,
    filter: Record<string, any> = {}
  ): Promise<T[]> {
    if (this.isMongo) {
      const docs = await MODEL_MAP[collection].find(filter).lean();
      return docs as T[];
    }
    const items = this.diskStore[collection] || [];
    const keys = Object.keys(filter);
    if (keys.length === 0) return [...items] as T[];
    return items.filter((item) =>
      keys.every((k) => {
        const target = filter[k];
        if (target && typeof target === 'object' && '$in' in target) {
          return Array.isArray(target.$in) && target.$in.includes(item[k]);
        }
        return item[k] === target;
      })
    ) as T[];
  }

  public async queryPaginated<T = any>(
    collection: CollectionKey,
    options: {
      filter?: Record<string, any>;
      search?: string;
      searchFields?: string[];
      page?: number;
      limit?: number;
      sortBy?: string;
      sortDir?: 'asc' | 'desc';
    } = {}
  ): Promise<{
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = Math.max(1, Number(options.page || 1));
    const limit = Math.min(200, Math.max(1, Number(options.limit || 50)));
    let items = await this.list<any>(collection, options.filter || {});

    if (options.search && options.search.trim()) {
      const q = options.search.trim().toLowerCase();
      const fields = options.searchFields || [];
      items = items.filter((item) => {
        if (fields.length === 0) {
          return JSON.stringify(item).toLowerCase().includes(q);
        }
        return fields.some((f) => String(item[f] || '').toLowerCase().includes(q));
      });
    }

    if (options.sortBy) {
      const key = options.sortBy;
      const dir = options.sortDir === 'asc' ? 1 : -1;
      items.sort((a, b) => {
        const av = a[key] ?? '';
        const bv = b[key] ?? '';
        if (av < bv) return -1 * dir;
        if (av > bv) return 1 * dir;
        return 0;
      });
    } else {
      items.sort((a, b) => {
        const at = new Date(a.createdAt || a.date || 0).getTime();
        const bt = new Date(b.createdAt || b.date || 0).getTime();
        return bt - at;
      });
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    return {
      items: items.slice(offset, offset + limit) as T[],
      total,
      page,
      limit,
      totalPages,
    };
  }

  public async findOne<T = any>(
    collection: CollectionKey,
    filter: Record<string, any>
  ): Promise<T | null> {
    if (this.isMongo) {
      return (await MODEL_MAP[collection].findOne(filter).lean()) as T | null;
    }
    const items = await this.list<T>(collection, filter);
    return items[0] || null;
  }

  public async findById<T = any>(collection: CollectionKey, id: string): Promise<T | null> {
    return this.findOne<T>(collection, { id });
  }

  public async count(collection: CollectionKey, filter: Record<string, any> = {}): Promise<number> {
    if (this.isMongo) {
      return MODEL_MAP[collection].countDocuments(filter);
    }
    const list = await this.list(collection, filter);
    return list.length;
  }

  public async insert<T extends Record<string, any>>(
    collection: CollectionKey,
    doc: T
  ): Promise<T> {
    const now = new Date().toISOString();
    const record = {
      ...doc,
      id: doc.id || `${collection}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: doc.createdAt || now,
      updatedAt: now,
    };

    if (this.isMongo) {
      const created = await MODEL_MAP[collection].create(record);
      return created.toObject() as T;
    }

    this.diskStore[collection].unshift(record);
    await this.flushDiskStore();
    return record as T;
  }

  public async upsert<T extends Record<string, any>>(
    collection: CollectionKey,
    filter: Record<string, any>,
    doc: T
  ): Promise<T> {
    const now = new Date().toISOString();
    if (this.isMongo) {
      const updated = await MODEL_MAP[collection]
        .findOneAndUpdate(
          filter,
          { $set: { ...doc, updatedAt: now } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        )
        .lean();
      return updated as T;
    }

    const list = this.diskStore[collection];
    const keys = Object.keys(filter);
    const idx = list.findIndex((item) => keys.every((k) => item[k] === filter[k]));
    if (idx >= 0) {
      const merged = { ...list[idx], ...doc, updatedAt: now };
      list[idx] = merged;
      await this.flushDiskStore();
      return merged as T;
    }
    return this.insert(collection, doc);
  }

  public async updateById<T = any>(
    collection: CollectionKey,
    id: string,
    updates: Record<string, any>
  ): Promise<T | null> {
    const now = new Date().toISOString();
    if (this.isMongo) {
      return (await MODEL_MAP[collection]
        .findOneAndUpdate({ id }, { $set: { ...updates, updatedAt: now } }, { new: true })
        .lean()) as T | null;
    }

    const list = this.diskStore[collection];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: now };
    await this.flushDiskStore();
    return list[idx] as T;
  }

  public async deleteById(collection: CollectionKey, id: string): Promise<boolean> {
    if (this.isMongo) {
      const res = await MODEL_MAP[collection].findOneAndDelete({ id });
      return Boolean(res);
    }

    const list = this.diskStore[collection];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    await this.flushDiskStore();
    return true;
  }

  public async clearAllOperationalData(): Promise<void> {
    const preserveCollections: CollectionKey[] = [
      'users',
      'rolePermissions',
      'departments',
      'courses',
      'chartOfAccounts',
      'bankAccounts',
    ];
    for (const key of Object.keys(MODEL_MAP) as CollectionKey[]) {
      if (preserveCollections.includes(key)) continue;
      if (this.isMongo) {
        await MODEL_MAP[key].deleteMany({});
      } else {
        this.diskStore[key] = [];
      }
    }
    if (!this.isMongo) {
      await this.flushDiskStore();
    }
  }
}

export const db = new PersistenceService();
