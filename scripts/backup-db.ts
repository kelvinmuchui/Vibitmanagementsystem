import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { db } from '../server/services/persistenceAdapter';

dotenv.config();

async function runBackup() {
  const backupDir = path.resolve(process.cwd(), 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  await db.init();
  const status = db.getStatus();

  const collections = [
    'users',
    'rolePermissions',
    'students',
    'admissions',
    'departments',
    'courses',
    'units',
    'teachers',
    'cohortEnrollments',
    'timetables',
    'courseNotes',
    'courseAssessments',
    'attendance',
    'examResults',
    'feeStructures',
    'feeInvoices',
    'paymentTransactions',
    'chartOfAccounts',
    'journalEntries',
    'bankAccounts',
    'bankReconciliations',
    'pettyCashVouchers',
    'pettyCashReplenishments',
    'supplierBills',
    'budgetAllocations',
    'fixedAssets',
    'staffMembers',
    'payrollRecords',
    'leaveRequests',
    'inventoryItems',
    'libraryBooks',
    'libraryBorrowings',
    'hostelRooms',
    'nurseryBatches',
    'agriFarmRecords',
    'cuppingRecords',
    'notifications',
    'messageLogs',
    'auditLogs',
    'storedDocuments',
  ] as const;

  const snapshot: Record<string, any> = {
    meta: {
      institution: 'Vibit Agricultural Training College (VATC)',
      exportedAt: new Date().toISOString(),
      storageEngine: status.storageType,
      databaseName: status.databaseName,
    },
    collections: {},
  };

  for (const col of collections) {
    const docs = await db.list(col);
    snapshot.collections[col] = col === 'users'
      ? docs.map(({ passwordHash: _ph, ...safe }: any) => safe)
      : docs;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outFile = path.join(backupDir, `vatc_backup_${stamp}.json`);
  fs.writeFileSync(outFile, JSON.stringify(snapshot, null, 2), 'utf8');
  console.log(`Backup written to ${outFile} (${status.storageType})`);
  process.exit(0);
}

runBackup().catch((err) => {
  console.error('Backup failed:', err);
  process.exit(1);
});
