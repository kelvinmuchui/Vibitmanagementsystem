import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Router } from 'express';
import { env } from '../../config/env';
import { db } from '../../services/persistenceAdapter';
import { postJournalEntry } from '../../services/accountingService';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requirePermission,
  requireRoles,
} from '../../middleware/authMiddleware';

const router = Router();

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

// --- Safe Document & Photo Upload (Replaces Base64 Bloat in Student Records) ---
router.post('/documents/upload', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { dataUrl, originalName, category } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ success: false, message: 'dataUrl payload is required' });
    }
    const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Invalid base64 data URL format' });
    }
    const mimeType = match[1].toLowerCase();
    const ext = ALLOWED_MIME_TYPES[mimeType];
    if (!ext) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported file type. Allowed: PNG, JPEG, WEBP, PDF.',
      });
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 5 * 1024 * 1024) {
      return res.status(413).json({ success: false, message: 'File exceeds 5MB limit.' });
    }

    fs.mkdirSync(env.uploadDir, { recursive: true });
    const safeFilename = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(env.uploadDir, safeFilename);
    if (!targetPath.startsWith(env.uploadDir + path.sep)) {
      return res.status(400).json({ success: false, message: 'Invalid file destination' });
    }
    fs.writeFileSync(targetPath, buffer);

    const docRecord = await db.insert('storedDocuments', {
      id: `file-${Date.now()}`,
      ownerId: req.authUser!.sub,
      category: category || 'general',
      originalName: path.basename(String(originalName || `upload${ext}`)),
      mimeType,
      sizeBytes: buffer.byteLength,
      storedFilename: safeFilename,
      publicUrl: `/api/operations/documents/file/${safeFilename}`,
    });

    await recordAuditLog(req, `Uploaded document '${docRecord.originalName}' (${docRecord.category})`, 'Document Storage');
    return res.status(201).json({ success: true, document: docRecord });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/documents/file/:filename', async (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  if (!safeName || safeName !== req.params.filename) {
    return res.status(400).json({ success: false, message: 'Invalid filename' });
  }
  const filePath = path.resolve(env.uploadDir, safeName);
  if (!filePath.startsWith(env.uploadDir + path.sep) || !fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
  }
  return res.sendFile(filePath);
});

// --- HR: Staff, Kenya Statutory Payroll & Leave ---
router.get('/hr/staff', requireAuth, requirePermission('hr-inventory', 'canView'), async (_req, res) => {
  const staff = await db.list('staffMembers');
  return res.json({ success: true, staff });
});

router.post('/hr/staff', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const s = req.body;
  if (!s.fullName || !s.email) {
    return res.status(400).json({ success: false, message: 'fullName and email are required' });
  }
  const count = await db.count('staffMembers');
  const id = s.id || `stf-${Date.now()}`;
  const staff = await db.upsert('staffMembers', { email: s.email.toLowerCase().trim() }, {
    id,
    employeeNo: s.employeeNo || `EMP-VATC-${String(count + 1).padStart(3, '0')}`,
    fullName: s.fullName.trim(),
    designation: s.designation || 'Lecturer / Trainer',
    department: s.department || 'Coffee Technology & Agronomy',
    email: s.email.toLowerCase().trim(),
    phone: s.phone || '+254 700 000 000',
    avatarUrl: s.avatarUrl || '',
    status: s.status || 'Active',
    basicSalary: Number(s.basicSalary || 85000),
    leaveBalance: Number(s.leaveBalance ?? 21),
  });
  await recordAuditLog(req, `Onboarded staff member ${staff.fullName} (${staff.employeeNo})`, 'HR & Payroll');
  return res.status(201).json({ success: true, staff });
});

router.put('/hr/staff/:id', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('staffMembers', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Staff member not found' });
  const s = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof s.fullName === 'string' && s.fullName.trim()) updates.fullName = s.fullName.trim();
  if (typeof s.designation === 'string') updates.designation = s.designation.trim();
  if (typeof s.department === 'string') updates.department = s.department.trim();
  if (typeof s.email === 'string' && s.email.trim()) updates.email = s.email.toLowerCase().trim();
  if (typeof s.phone === 'string') updates.phone = s.phone.trim();
  if (s.status && ['Active', 'On Leave', 'Suspended', 'Terminated'].includes(s.status)) updates.status = s.status;
  if (s.basicSalary !== undefined) updates.basicSalary = Number(s.basicSalary);
  if (s.leaveBalance !== undefined) updates.leaveBalance = Number(s.leaveBalance);
  const updated = await db.updateById('staffMembers', existing.id, updates);
  await recordAuditLog(req, `Updated staff member ${updated.fullName} (${updated.employeeNo})`, 'HR & Payroll');
  return res.json({ success: true, staff: updated });
});

router.delete('/hr/staff/:id', requireAuth, requirePermission('hr-inventory', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('staffMembers', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Staff member not found' });
  await db.deleteById('staffMembers', existing.id);
  await recordAuditLog(req, `Deleted staff member ${existing.fullName} (${existing.employeeNo})`, 'HR & Payroll');
  return res.json({ success: true, message: `Staff member ${existing.fullName} deleted.` });
});

router.get('/hr/payroll', requireAuth, requirePermission('hr-inventory', 'canView'), async (_req, res) => {
  const payroll = await db.list('payrollRecords');
  return res.json({ success: true, payroll });
});

router.post('/hr/payroll/run', requireAuth, requirePermission('hr-inventory', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  try {
    const period = String(req.body.period || new Date().toISOString().slice(0, 7));
    const staffList = (await db.list('staffMembers')).filter((s) => s.status === 'Active');
    if (staffList.length === 0) {
      return res.status(400).json({ success: false, message: 'No active staff members found for payroll run.' });
    }

    let totalGross = 0;
    let totalPaye = 0;
    let totalNssf = 0;
    let totalShif = 0;
    let totalHousing = 0;
    let totalNet = 0;
    const createdRecords: any[] = [];

    for (const st of staffList) {
      const existing = await db.findOne('payrollRecords', { period, staffId: st.id });
      if (existing) continue;

      const gross = Math.round(Number(st.basicSalary || 0));
      const nssf = Math.min(2160, Math.round(gross * 0.06));
      const shif = Math.round(gross * 0.0275);
      const housingLevy = Math.round(gross * 0.015);
      const taxable = Math.max(0, gross - nssf);
      const paye = taxable > 24000 ? Math.round((taxable - 24000) * 0.25) : 0;
      const netPay = Math.max(0, gross - (paye + nssf + shif + housingLevy));

      totalGross += gross;
      totalPaye += paye;
      totalNssf += nssf;
      totalShif += shif;
      totalHousing += housingLevy;
      totalNet += netPay;

      const rec = await db.insert('payrollRecords', {
        id: `pay-${period}-${st.id}`,
        payrollNo: `PAY-${period}-${st.employeeNo}`,
        period,
        staffId: st.id,
        staffName: st.fullName,
        employeeNo: st.employeeNo,
        grossPay: gross,
        paye,
        nssf,
        shif,
        housingLevy,
        netPay,
        status: 'Paid',
      });
      createdRecords.push(rec);
    }

    if (createdRecords.length === 0) {
      return res.status(409).json({
        success: false,
        message: `Payroll for period ${period} has already been processed for all active staff.`,
      });
    }

    const lines: any[] = [{ accountCode: '5100', debit: totalGross, credit: 0 }];
    if (totalPaye > 0) lines.push({ accountCode: '2120', debit: 0, credit: totalPaye });
    if (totalShif > 0) lines.push({ accountCode: '2130', debit: 0, credit: totalShif });
    if (totalNssf > 0) lines.push({ accountCode: '2140', debit: 0, credit: totalNssf });
    if (totalHousing > 0) lines.push({ accountCode: '2150', debit: 0, credit: totalHousing });
    if (totalNet > 0) lines.push({ accountCode: '1120', debit: 0, credit: totalNet });

    const journal = await postJournalEntry({
      date: new Date().toISOString().slice(0, 10),
      reference: `PAYROLL-${period}-${Date.now().toString().slice(-4)}`,
      particulars: `Monthly staff payroll (${period}) for ${createdRecords.length} active staff`,
      sourceModule: 'HR Payroll',
      postedBy: req.authUser!.name,
      lines,
    });

    for (const r of createdRecords) {
      await db.updateById('payrollRecords', r.id, { journalEntryId: journal.id });
    }

    await recordAuditLog(req, `Ran payroll for ${period} (${createdRecords.length} staff, Gross KES ${totalGross})`, 'HR & Payroll');
    return res.status(201).json({ success: true, processedCount: createdRecords.length, payroll: createdRecords, journal });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/hr/leave', requireAuth, requirePermission('hr-inventory', 'canView'), async (_req, res) => {
  const leaveRequests = await db.list('leaveRequests');
  return res.json({ success: true, leaveRequests });
});

router.post('/hr/leave', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { staffId, type, days, startDate } = req.body;
  const staff = await db.findById('staffMembers', staffId);
  if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });
  const leave = await db.insert('leaveRequests', {
    id: `lve-${Date.now()}`,
    staffId: staff.id,
    staffName: staff.fullName,
    empNo: staff.employeeNo,
    type: type || 'Annual Leave',
    days: Number(days || 1),
    startDate: startDate || new Date().toISOString().slice(0, 10),
    status: 'Pending',
  });
  await recordAuditLog(req, `Submitted leave request for ${staff.fullName} (${leave.days} days)`, 'HR & Leave');
  return res.status(201).json({ success: true, leaveRequest: leave });
});

router.patch('/hr/leave/:id', requireAuth, requirePermission('hr-inventory', 'canApprove'), async (req: AuthenticatedRequest, res) => {
  const { status } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be Approved or Rejected' });
  }
  const leave = await db.findById('leaveRequests', req.params.id);
  if (!leave) return res.status(404).json({ success: false, message: 'Leave request not found' });

  const updated = await db.updateById('leaveRequests', leave.id, {
    status,
    reviewedBy: req.authUser!.name,
  });
  if (status === 'Approved') {
    const staff = await db.findById('staffMembers', leave.staffId);
    if (staff) {
      await db.updateById('staffMembers', staff.id, {
        leaveBalance: Math.max(0, (staff.leaveBalance || 0) - (leave.days || 0)),
      });
    }
  }
  await recordAuditLog(req, `${status} leave request ${leave.id} for ${leave.staffName}`, 'HR & Leave');
  return res.json({ success: true, leaveRequest: updated });
});

// --- Inventory, Library, Hostels ---
router.get('/inventory', requireAuth, requirePermission('hr-inventory', 'canView'), async (_req, res) => {
  const items = await db.list('inventoryItems');
  return res.json({ success: true, items });
});

router.post('/inventory', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const it = req.body;
  if (!it.name) return res.status(400).json({ success: false, message: 'Item name is required' });
  const id = it.id || `inv-itm-${Date.now()}`;
  const item = await db.upsert('inventoryItems', { id }, {
    id,
    sku: it.sku || `SKU-${Date.now().toString().slice(-5)}`,
    name: it.name,
    category: it.category || 'Farm & Lab Supplies',
    quantity: Number(it.quantity || 0),
    unit: it.unit || 'Units',
    unitCost: Number(it.unitCost || 0),
    reorderLevel: Number(it.reorderLevel || 10),
  });
  await recordAuditLog(req, `Updated inventory item ${item.name} (Qty: ${item.quantity})`, 'Inventory');
  return res.status(201).json({ success: true, item });
});

router.put('/inventory/:id', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('inventoryItems', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Inventory item not found' });
  const it = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof it.name === 'string' && it.name.trim()) updates.name = it.name.trim();
  if (typeof it.category === 'string') updates.category = it.category;
  if (it.quantity !== undefined) updates.quantity = Number(it.quantity);
  if (typeof it.unit === 'string') updates.unit = it.unit;
  if (it.unitCost !== undefined) updates.unitCost = Number(it.unitCost);
  if (it.reorderLevel !== undefined) updates.reorderLevel = Number(it.reorderLevel);
  const updated = await db.updateById('inventoryItems', existing.id, updates);
  await recordAuditLog(req, `Edited inventory item ${updated.name}`, 'Inventory');
  return res.json({ success: true, item: updated });
});

router.delete('/inventory/:id', requireAuth, requirePermission('hr-inventory', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('inventoryItems', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Inventory item not found' });
  await db.deleteById('inventoryItems', existing.id);
  await recordAuditLog(req, `Deleted inventory item ${existing.name}`, 'Inventory');
  return res.json({ success: true, message: `Inventory item ${existing.name} deleted.` });
});

router.get('/library', requireAuth, requirePermission('hr-inventory', 'canView'), async (_req, res) => {
  const [books, borrowings] = await Promise.all([
    db.list('libraryBooks'),
    db.list('libraryBorrowings'),
  ]);
  return res.json({ success: true, books, borrowings });
});

router.post('/library/books', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const b = req.body;
  if (!b.title || !b.isbn) return res.status(400).json({ success: false, message: 'title and isbn required' });
  const book = await db.upsert('libraryBooks', { isbn: b.isbn }, {
    id: b.id || `bk-${Date.now()}`,
    isbn: b.isbn,
    title: b.title,
    author: b.author || 'VATC Press',
    category: b.category || 'Coffee Agronomy',
    totalCopies: Number(b.totalCopies || 1),
    availableCopies: Number(b.availableCopies ?? b.totalCopies ?? 1),
    rackLocation: b.rackLocation || 'Shelf A1',
  });
  return res.status(201).json({ success: true, book });
});

router.put('/library/books/:id', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('libraryBooks', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Library book not found' });
  const b = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
  if (typeof b.author === 'string') updates.author = b.author.trim();
  if (typeof b.category === 'string') updates.category = b.category.trim();
  if (typeof b.isbn === 'string') updates.isbn = b.isbn.trim();
  if (b.totalCopies !== undefined) updates.totalCopies = Number(b.totalCopies);
  if (b.availableCopies !== undefined) updates.availableCopies = Number(b.availableCopies);
  if (typeof b.rackLocation === 'string') updates.rackLocation = b.rackLocation.trim();
  const updated = await db.updateById('libraryBooks', existing.id, updates);
  await recordAuditLog(req, `Updated library book ${updated.title}`, 'Library');
  return res.json({ success: true, book: updated });
});

router.delete('/library/books/:id', requireAuth, requirePermission('hr-inventory', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('libraryBooks', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Library book not found' });
  await db.deleteById('libraryBooks', existing.id);
  await recordAuditLog(req, `Deleted library book ${existing.title} (${existing.isbn})`, 'Library');
  return res.json({ success: true, message: `Book ${existing.title} removed from catalog.` });
});

router.post('/library/borrow', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { bookId, borrowerId, borrowerName, dueDate } = req.body;
  const book = await db.findById('libraryBooks', bookId);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  if (book.availableCopies <= 0) {
    return res.status(400).json({ success: false, message: 'No copies currently available for borrowing' });
  }
  await db.updateById('libraryBooks', book.id, { availableCopies: book.availableCopies - 1 });
  const borrowing = await db.insert('libraryBorrowings', {
    id: `brw-${Date.now()}`,
    bookId: book.id,
    bookTitle: book.title,
    borrowerId: borrowerId || req.authUser!.sub,
    borrowerName: borrowerName || req.authUser!.name,
    borrowedAt: new Date().toISOString().slice(0, 10),
    dueDate: dueDate || new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10),
    status: 'Borrowed',
  });
  return res.status(201).json({ success: true, borrowing });
});

router.post('/library/return/:borrowingId', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req, res) => {
  const borrowing = await db.findById('libraryBorrowings', req.params.borrowingId);
  if (!borrowing || borrowing.status === 'Returned') {
    return res.status(404).json({ success: false, message: 'Active borrowing record not found' });
  }
  const book = await db.findById('libraryBooks', borrowing.bookId);
  if (book) {
    await db.updateById('libraryBooks', book.id, {
      availableCopies: Math.min(book.totalCopies, book.availableCopies + 1),
    });
  }
  const updated = await db.updateById('libraryBorrowings', borrowing.id, {
    status: 'Returned',
    returnedAt: new Date().toISOString().slice(0, 10),
  });
  return res.json({ success: true, borrowing: updated });
});

router.get('/hostels', requireAuth, requirePermission('hr-inventory', 'canView'), async (_req, res) => {
  const rooms = await db.list('hostelRooms');
  return res.json({ success: true, rooms });
});

router.post('/hostels', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req, res) => {
  const r = req.body;
  const room = await db.upsert('hostelRooms', { roomNumber: r.roomNumber }, {
    id: r.id || `rm-${Date.now()}`,
    block: r.block || 'Block A',
    roomNumber: r.roomNumber,
    capacity: Number(r.capacity || 4),
    occupied: Number(r.occupied || 0),
    occupants: Array.isArray(r.occupants) ? r.occupants : [],
    feePerSemester: Number(r.feePerSemester || 12000),
    status: r.status || 'Available',
  });
  return res.status(201).json({ success: true, room });
});

router.put('/hostels/:id', requireAuth, requirePermission('hr-inventory', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('hostelRooms', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Hostel room not found' });
  const r = req.body || {};
  const updates: Record<string, any> = {};
  if (typeof r.block === 'string') updates.block = r.block;
  if (typeof r.roomNumber === 'string') updates.roomNumber = r.roomNumber;
  if (r.capacity !== undefined) updates.capacity = Number(r.capacity);
  if (r.occupied !== undefined) updates.occupied = Number(r.occupied);
  if (r.feePerSemester !== undefined) updates.feePerSemester = Number(r.feePerSemester);
  if (typeof r.status === 'string') updates.status = r.status;
  const updated = await db.updateById('hostelRooms', existing.id, updates);
  await recordAuditLog(req, `Updated hostel room ${updated.roomNumber}`, 'Hostels');
  return res.json({ success: true, room: updated });
});

router.delete('/hostels/:id', requireAuth, requirePermission('hr-inventory', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('hostelRooms', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Hostel room not found' });
  await db.deleteById('hostelRooms', existing.id);
  await recordAuditLog(req, `Deleted hostel room ${existing.roomNumber}`, 'Hostels');
  return res.json({ success: true, message: `Hostel room ${existing.roomNumber} deleted.` });
});

// --- Coffee Technology & Agribusiness ---
router.get('/coffee-agri', requireAuth, requirePermission('coffee-agri', 'canView'), async (_req, res) => {
  const [nurseryBatches, agriFarmRecords, cuppingRecords] = await Promise.all([
    db.list('nurseryBatches'),
    db.list('agriFarmRecords'),
    db.list('cuppingRecords'),
  ]);
  return res.json({ success: true, nurseryBatches, agriFarmRecords, cuppingRecords });
});

router.post('/coffee-agri/nursery', requireAuth, requirePermission('coffee-agri', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const b = req.body;
  const batch = await db.insert('nurseryBatches', {
    id: b.id || `nur-${Date.now()}`,
    ...b,
  });
  await recordAuditLog(req, `Logged nursery batch ${batch.batchCode} (${batch.variety})`, 'Coffee & Agribusiness');
  return res.status(201).json({ success: true, batch });
});

router.put('/coffee-agri/nursery/:id', requireAuth, requirePermission('coffee-agri', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('nurseryBatches', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Nursery batch not found' });
  const b = req.body || {};
  const updates = {
    ...(b.batchCode ? { batchCode: b.batchCode } : {}),
    ...(b.variety ? { variety: b.variety } : {}),
    ...(b.seedCount !== undefined ? { seedCount: Number(b.seedCount) } : {}),
    ...(b.pottedCount !== undefined ? { pottedCount: Number(b.pottedCount) } : {}),
    ...(b.germinationRate !== undefined ? { germinationRate: Number(b.germinationRate) } : {}),
    ...(b.soilPh !== undefined ? { soilPh: Number(b.soilPh) } : {}),
    ...(b.status ? { status: b.status } : {}),
  };
  const updated = await db.updateById('nurseryBatches', existing.id, updates);
  await recordAuditLog(req, `Updated nursery batch ${updated.batchCode}`, 'Coffee & Agribusiness');
  return res.json({ success: true, batch: updated });
});

router.delete('/coffee-agri/nursery/:id', requireAuth, requirePermission('coffee-agri', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('nurseryBatches', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Nursery batch not found' });
  await db.deleteById('nurseryBatches', existing.id);
  await recordAuditLog(req, `Deleted nursery batch ${existing.batchCode}`, 'Coffee & Agribusiness');
  return res.json({ success: true, message: `Nursery batch ${existing.batchCode} deleted.` });
});

router.post('/coffee-agri/farm', requireAuth, requirePermission('coffee-agri', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const r = req.body;
  const record = await db.insert('agriFarmRecords', {
    id: r.id || `frm-${Date.now()}`,
    ...r,
  });
  await recordAuditLog(req, `Logged farm plot record ${record.plotName} (${record.cropOrLivestock})`, 'Coffee & Agribusiness');
  return res.status(201).json({ success: true, record });
});

router.put('/coffee-agri/farm/:id', requireAuth, requirePermission('coffee-agri', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('agriFarmRecords', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Farm plot not found' });
  const r = req.body || {};
  const updates = {
    ...(r.cropOrLivestock ? { cropOrLivestock: r.cropOrLivestock } : {}),
    ...(r.plotName ? { plotName: r.plotName } : {}),
    ...(r.sizeAcres !== undefined ? { sizeAcres: Number(r.sizeAcres) } : {}),
    ...(r.estimatedYieldKg !== undefined ? { estimatedYieldKg: Number(r.estimatedYieldKg) } : {}),
    ...(r.irrigationType ? { irrigationType: r.irrigationType } : {}),
  };
  const updated = await db.updateById('agriFarmRecords', existing.id, updates);
  await recordAuditLog(req, `Updated farm plot ${updated.plotName}`, 'Coffee & Agribusiness');
  return res.json({ success: true, record: updated });
});

router.delete('/coffee-agri/farm/:id', requireAuth, requirePermission('coffee-agri', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('agriFarmRecords', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Farm plot not found' });
  await db.deleteById('agriFarmRecords', existing.id);
  await recordAuditLog(req, `Deleted farm plot ${existing.plotName}`, 'Coffee & Agribusiness');
  return res.json({ success: true, message: `Farm plot ${existing.plotName} deleted.` });
});

router.post('/coffee-agri/cupping', requireAuth, requirePermission('coffee-agri', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const c = req.body;
  // Server-authoritative SCA 100-point calculation (5 sensory attributes + 50 baseline clean cup/uniformity/sweetness)
  const scaTotalScore =
    Math.round(
      ((Number(c.fragranceScore || 0) +
        Number(c.flavorScore || 0) +
        Number(c.acidityScore || 0) +
        Number(c.bodyScore || 0) +
        Number(c.balanceScore || 0)) +
        50) *
        100
    ) / 100;
  const record = await db.insert('cuppingRecords', {
    id: c.id || `cup-${Date.now()}`,
    ...c,
    scaTotalScore: Math.min(100, Math.max(0, c.scaTotalScore || scaTotalScore)),
    graderName: c.graderName || req.authUser!.name,
  });
  await recordAuditLog(req, `Recorded SCA cupping lot ${record.lotNumber} (${record.scaTotalScore} pts)`, 'Coffee & Agribusiness');
  return res.status(201).json({ success: true, record });
});

router.delete('/coffee-agri/cupping/:id', requireAuth, requirePermission('coffee-agri', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('cuppingRecords', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Cupping record not found' });
  await db.deleteById('cuppingRecords', existing.id);
  await recordAuditLog(req, `Deleted cupping record ${existing.lotNumber}`, 'Coffee & Agribusiness');
  return res.json({ success: true, message: `Cupping record ${existing.lotNumber} deleted.` });
});

// --- Field Reports (Voice / Inspection Logs) ---
router.get('/field-reports', requireAuth, requirePermission('crm-comm', 'canView'), async (_req, res) => {
  const reports = await db.list('fieldReports');
  return res.json({ success: true, reports });
});

router.post('/field-reports', requireAuth, requirePermission('crm-comm', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const r = req.body || {};
  if (!r.rawTranscript || !String(r.rawTranscript).trim()) {
    return res.status(400).json({ success: false, message: 'Field report transcript or notes are required' });
  }
  const report = await db.insert('fieldReports', {
    id: r.id || `rpt-${Date.now()}`,
    reporterName: String(r.reporterName || req.authUser!.name).trim(),
    stationLocation: String(r.stationLocation || 'VATC Campus').trim(),
    category: String(r.category || 'General Inspection'),
    priority: ['Normal', 'High', 'Urgent'].includes(r.priority) ? r.priority : 'Normal',
    rawTranscript: String(r.rawTranscript).trim(),
    structuredReport: r.structuredReport || {
      summary: String(r.rawTranscript).trim().slice(0, 120),
      keyFindings: [],
      actionRequired: 'Pending review',
    },
    timestamp: r.timestamp || new Date().toISOString().slice(0, 16).replace('T', ' '),
  });
  await recordAuditLog(req, `Logged field report at ${report.stationLocation} (${report.category})`, 'CRM & Field Reports');
  return res.status(201).json({ success: true, report });
});

router.delete('/field-reports/:id', requireAuth, requirePermission('crm-comm', 'canDelete'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('fieldReports', req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Field report not found' });
  await db.deleteById('fieldReports', existing.id);
  await recordAuditLog(req, `Deleted field report ${existing.id}`, 'CRM & Field Reports');
  return res.json({ success: true, message: 'Field report deleted.' });
});

// --- Notifications, Audit Logs, Backup ---
router.get('/notifications', requireAuth, async (_req, res) => {
  const notifications = await db.list('notifications');
  return res.json({ success: true, notifications });
});

router.patch('/notifications/:id/read', requireAuth, async (req, res) => {
  const updated = await db.updateById('notifications', req.params.id, { read: true });
  return res.json({ success: true, notification: updated });
});

router.get('/audit-logs', requireAuth, requirePermission('audit-settings', 'canView'), async (req, res) => {
  const result = await db.queryPaginated('auditLogs', {
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 100),
    search: String(req.query.search || ''),
    searchFields: ['userName', 'role', 'action', 'module'],
  });
  return res.json({ success: true, auditLogs: result.items, total: result.total });
});

router.get('/admin/backup', requireAuth, requireRoles('Super Admin', 'Principal', 'ICT Administrator'), async (req: AuthenticatedRequest, res) => {
  const [
    students,
    admissions,
    courses,
    teachers,
    feeInvoices,
    paymentTransactions,
    chartOfAccounts,
    journalEntries,
    bankAccounts,
    staffMembers,
    nurseryBatches,
    cuppingRecords,
    agriFarmRecords,
  ] = await Promise.all([
    db.list('students'),
    db.list('admissions'),
    db.list('courses'),
    db.list('teachers'),
    db.list('feeInvoices'),
    db.list('paymentTransactions'),
    db.list('chartOfAccounts'),
    db.list('journalEntries'),
    db.list('bankAccounts'),
    db.list('staffMembers'),
    db.list('nurseryBatches'),
    db.list('cuppingRecords'),
    db.list('agriFarmRecords'),
  ]);
  await recordAuditLog(req, 'Generated institutional database backup snapshot', 'Backup & Compliance');
  return res.json({
    success: true,
    backupVersion: '2.0',
    institution: 'Vibit Agricultural Training College (VATC)',
    exportedAt: new Date().toISOString(),
    exportedBy: req.authUser!.email,
    collections: {
      students,
      admissions,
      courses,
      teachers,
      feeInvoices,
      paymentTransactions,
      chartOfAccounts,
      journalEntries,
      bankAccounts,
      staffMembers,
      nurseryBatches,
      cuppingRecords,
      agriFarmRecords,
    },
  });
});

export default router;
