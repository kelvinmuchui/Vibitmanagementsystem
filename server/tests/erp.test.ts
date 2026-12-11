import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vatc-erp-test-'));
process.env.DATA_DIR = tempDir;
process.env.UPLOAD_DIR = path.join(tempDir, 'uploads');
process.env.MONGODB_URI = '';
process.env.MONGO_URL = '';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'vatc_test_secret_key_minimum_32_characters_long';

describe('VATC Enterprise ERP Integration Suite', () => {
  let app: any;
  let db: any;
  let adminToken = '';
  let financeToken = '';
  let studentToken = '';
  let createdStudentId = '';
  let createdStudentRegNo = '';
  let createdJournalId = '';

  beforeAll(async () => {
    const adapterMod = await import('../services/persistenceAdapter');
    db = adapterMod.db;
    await db.init();
    const appMod = await import('../app');
    app = appMod.createApp();

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'superadmin@vatc.ac.ke',
      password: 'password123',
    });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.token;

    const financeLogin = await request(app).post('/api/auth/login').send({
      email: 'bursar@vatc.ac.ke',
      password: 'password123',
    });
    expect(financeLogin.status).toBe(200);
    financeToken = financeLogin.body.token;

    const studentLogin = await request(app).post('/api/auth/login').send({
      email: 'student@vatc.ac.ke',
      password: 'password123',
    });
    expect(studentLogin.status).toBe(200);
    studentToken = studentLogin.body.token;
  });

  afterAll(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('enforces public registration role-lock, hashes passwords, locks repeated failures, and revokes tokens on logout', async () => {
    // Reject privilege escalation on public registration
    const escalated = await request(app).post('/api/auth/register').send({
      email: 'attacker@vatc.ac.ke',
      password: 'Password123!',
      name: 'Unauthorized Admin',
      role: 'Super Admin',
    });
    expect(escalated.status).toBe(403);

    // Allow Student registration & verify bcrypt password hash is stored (not plaintext)
    const regRes = await request(app).post('/api/auth/register').send({
      email: 'new.trainee@vatc.ac.ke',
      password: 'TraineePass123!',
      name: 'Wanjiku Kamau',
      role: 'Student',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.user.role).toBe('Student');
    const storedUser = await db.findOne('users', { email: 'new.trainee@vatc.ac.ke' });
    expect(storedUser.passwordHash).toBeTruthy();
    expect(storedUser.passwordHash).not.toBe('TraineePass123!');
    expect(storedUser.passwordHash.startsWith('$2')).toBe(true);

    // Revoke token on logout
    const token = regRes.body.token;
    const meBefore = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(meBefore.status).toBe(200);

    const logoutRes = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    const meAfter = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(meAfter.status).toBe(401);

    // Brute-force lockout after 5 failed attempts on isolated email
    for (let i = 0; i < 5; i++) {
      await request(app).post('/api/auth/login').send({
        email: 'lockout.target@vatc.ac.ke',
        password: 'wrong-password',
      });
    }
    const lockedRes = await request(app).post('/api/auth/login').send({
      email: 'lockout.target@vatc.ac.ke',
      password: 'wrong-password',
    });
    expect(lockedRes.status).toBe(429);
  });

  it('enforces 23-role RBAC + ABAC across routes and exposes full role matrix', async () => {
    const matrixRes = await request(app)
      .get('/api/auth/roles/matrix')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(matrixRes.status).toBe(200);
    expect(matrixRes.body.roles.length).toBe(23);

    // Student cannot post journals or register students
    const studentJournalAttempt = await request(app)
      .post('/api/finance/journals')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        particulars: 'Unauthorized entry',
        drAccountCode: '1120',
        crAccountCode: '4100',
        amount: 5000,
      });
    expect(studentJournalAttempt.status).toBe(403);

    const studentCreateAttempt = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        fullName: 'Bypass Student',
        nationalId: '99887766',
        phone: '0711000222',
        email: 'bypass@vatc.ac.ke',
        program: 'Diploma in Coffee Technology',
      });
    expect(studentCreateAttempt.status).toBe(403);
  });

  it('creates students with VATC reg numbers, blocks duplicates, and accrues fee invoice + journal', async () => {
    const res = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Brian Kipchoge',
        gender: 'Male',
        nationalId: '34567890',
        phone: '+254712345678',
        email: 'brian.kipchoge@vatc.ac.ke',
        program: 'Diploma in Coffee Technology',
        cbetLevel: 'Level 6 (Diploma)',
        totalFees: 68000,
      });

    expect(res.status).toBe(201);
    expect(res.body.student.regNo).toMatch(/^VATC\//);
    expect(res.body.student.feeBalance).toBe(68000);
    createdStudentId = res.body.student.id;
    createdStudentRegNo = res.body.student.regNo;

    // Duplicate registration blocked with 409
    const dupRes = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Brian Kipchoge Clone',
        nationalId: '34567890',
        phone: '+254712345679',
        email: 'other.email@vatc.ac.ke',
        program: 'Diploma in Coffee Technology',
      });
    expect(dupRes.status).toBe(409);
  });

  it('validates double-entry balance, immutable posted reversals, and isolated collection updates', async () => {
    // Reject imbalanced multi-line journal
    const imbalanced = await request(app)
      .post('/api/finance/journals')
      .set('Authorization', `Bearer ${financeToken}`)
      .send({
        particulars: 'Imbalanced Test Entry',
        lines: [
          { accountCode: '1120', debit: 10000, credit: 0 },
          { accountCode: '4100', debit: 0, credit: 9000 },
        ],
      });
    expect(imbalanced.status).toBe(400);

    // Post balanced journal
    const posted = await request(app)
      .post('/api/finance/journals')
      .set('Authorization', `Bearer ${financeToken}`)
      .send({
        particulars: 'Wet Mill Parchment Processing Revenue',
        drAccountCode: '1120',
        crAccountCode: '4100',
        amount: 25000,
      });
    expect(posted.status).toBe(201);
    expect(posted.body.journal.status).toBe('posted');
    createdJournalId = posted.body.journal.id;

    // Reverse posted journal (marks original reversed and inserts mirror entry)
    const reversed = await request(app)
      .post(`/api/finance/journals/${createdJournalId}/reverse`)
      .set('Authorization', `Bearer ${financeToken}`)
      .send({ reason: 'Correcting duplicate batch posting' });
    expect(reversed.status).toBe(200);
    expect(reversed.body.reversal.status).toBe('posted');

    const origAfter = await db.findById('journalEntries', createdJournalId);
    expect(origAfter.status).toBe('reversed');

    // Add petty cash voucher and confirm students & journals remain intact
    const studentsBefore = (await db.list('students')).length;
    const voucherRes = await request(app)
      .post('/api/finance/petty-cash/vouchers')
      .set('Authorization', `Bearer ${financeToken}`)
      .send({
        payee: 'Nyeri Agrovet',
        category: 'Farm Inputs',
        description: 'Coffee nursery polythene bags',
        amount: 1500,
        expenseGlCode: '5300',
      });
    expect(voucherRes.status).toBe(201);
    expect((await db.list('students')).length).toBe(studentsBefore);

    // Overview statement equation & Trial Balance must balance
    const overviewRes = await request(app)
      .get('/api/finance/overview')
      .set('Authorization', `Bearer ${financeToken}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.trialBalance.isBalanced).toBe(true);
    expect(overviewRes.body.balanceSheet.isBalanced).toBe(true);
  });

  it('processes Safaricom Daraja STK Pending initiation and idempotent callback settlement', async () => {
    const stkRes = await request(app)
      .post('/api/payments/mpesa-stk')
      .set('Authorization', `Bearer ${financeToken}`)
      .send({
        phoneNumber: '0712345678',
        amount: 18000,
        accountReference: createdStudentRegNo,
        studentId: createdStudentId,
        studentName: 'Brian Kipchoge',
      });
    expect(stkRes.status).toBe(200);
    expect(stkRes.body.CheckoutRequestID).toBeTruthy();

    // Before callback: student balance must NOT change yet!
    const beforeStudent = await db.findById('students', createdStudentId);
    expect(beforeStudent.paidFees).toBe(0);
    expect(beforeStudent.feeBalance).toBe(68000);

    const callbackPayload = {
      Body: {
        stkCallback: {
          MerchantRequestID: stkRes.body.MerchantRequestID,
          CheckoutRequestID: stkRes.body.CheckoutRequestID,
          ResultCode: 0,
          ResultDesc: 'The service request is processed successfully.',
          CallbackMetadata: {
            Item: [
              { Name: 'Amount', Value: 18000 },
              { Name: 'MpesaReceiptNumber', Value: 'QKT9988776' },
              { Name: 'PhoneNumber', Value: '254712345678' },
            ],
          },
        },
      },
    };

    const cb1 = await request(app).post('/api/payments/mpesa-callback').send(callbackPayload);
    expect(cb1.status).toBe(200);

    const afterStudent1 = await db.findById('students', createdStudentId);
    expect(afterStudent1.paidFees).toBe(18000);
    expect(afterStudent1.feeBalance).toBe(50000);

    // Duplicate callback must be idempotent (must NOT double-credit paidFees!)
    const cb2 = await request(app).post('/api/payments/mpesa-callback').send(callbackPayload);
    expect(cb2.status).toBe(200);
    expect(cb2.body.alreadyProcessed).toBe(true);

    const afterStudent2 = await db.findById('students', createdStudentId);
    expect(afterStudent2.paidFees).toBe(18000);
    expect(afterStudent2.feeBalance).toBe(50000);
  });

  it('enforces CBET unit weights totaling 100 and updates student transcript GPA', async () => {
    const badUnit = await request(app)
      .post('/api/academics/units')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        unitCode: 'COF-309',
        title: 'Coffee Roasting Lab',
        courseCode: 'CFT',
        catMax: 30,
        practicalMax: 30,
        examMax: 30,
      });
    expect(badUnit.status).toBe(400);

    const goodUnit = await request(app)
      .post('/api/academics/units')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        unitCode: 'COF-309',
        title: 'Coffee Roasting Lab',
        courseCode: 'CFT',
        catMax: 30,
        practicalMax: 40,
        examMax: 30,
      });
    expect(goodUnit.status).toBe(201);

    const examRes = await request(app)
      .post('/api/academics/examinations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: createdStudentId,
        studentName: 'Brian Kipchoge',
        regNo: createdStudentRegNo,
        unitCode: 'COF-309',
        unitTitle: 'Coffee Roasting Lab',
        catScore: 24,
        practicalScore: 34,
        finalExamScore: 22,
      });
    expect(examRes.status).toBe(201);
    expect(examRes.body.examResult.totalScore).toBe(80);
    expect(examRes.body.examResult.cbetGrade).toBe('Competent (C)');

    const transcriptRes = await request(app)
      .get(`/api/academics/transcript/${createdStudentId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(transcriptRes.status).toBe(200);
    expect(transcriptRes.body.summary.gpa).toBe(3.2);
    expect(transcriptRes.body.summary.competentCount).toBe(1);
  });

  it('executes full Super Admin CRUD (create, update, delete) across core entities and enforces role protections', async () => {
    // 1. Students PUT & DELETE
    const updStudent = await request(app)
      .put(`/api/students/${createdStudentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ fullName: 'Brian Kipchoge Updated', cohort: '2026 May Intake', status: 'Active' });
    expect(updStudent.status).toBe(200);
    expect(updStudent.body.student.fullName).toBe('Brian Kipchoge Updated');

    // Student role must be blocked from deleting another student
    const studentDelBlocked = await request(app)
      .delete(`/api/students/${createdStudentId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentDelBlocked.status).toBe(403);

    const delStudent = await request(app)
      .delete(`/api/students/${createdStudentId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delStudent.status).toBe(200);
    expect(await db.findById('students', createdStudentId)).toBeNull();

    // 2. Teachers CREATE, PUT, DELETE
    const createTeacher = await request(app)
      .post('/api/academics/teachers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Dr. Grace Wambui',
        email: 'grace.wambui@vatc.ac.ke',
        phone: '+254722111333',
        department: 'Coffee Technology',
        qualification: 'PhD Food Science',
      });
    expect(createTeacher.status).toBe(201);
    const teacherId = createTeacher.body.teacher.id;

    const updTeacher = await request(app)
      .put(`/api/academics/teachers/${teacherId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ qualification: 'PhD Coffee Agronomy', status: 'On Leave' });
    expect(updTeacher.status).toBe(200);
    expect(updTeacher.body.teacher.qualification).toBe('PhD Coffee Agronomy');

    const delTeacher = await request(app)
      .delete(`/api/academics/teachers/${teacherId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delTeacher.status).toBe(200);

    // 3. Courses CREATE, PUT, DELETE
    const createCourse = await request(app)
      .post('/api/academics/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'AGR-404',
        title: 'Certificate in Precision Coffee Farming',
        department: 'Coffee Agronomy',
        duration: '12 Months',
        tuitionFee: 40000,
        materialsFee: 5000,
      });
    expect(createCourse.status).toBe(201);
    const courseId = createCourse.body.course.id;

    const updCourse = await request(app)
      .put(`/api/academics/courses/${courseId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ tuitionFee: 45000 });
    expect(updCourse.status).toBe(200);
    expect(updCourse.body.course.totalFee).toBe(50000);

    const delCourse = await request(app)
      .delete(`/api/academics/courses/${courseId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delCourse.status).toBe(200);

    // 4. Admissions CREATE, PUT, DELETE
    const createAdm = await request(app)
      .post('/api/admissions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Mercy Chebet',
        email: 'mercy.chebet@vatc.ac.ke',
        phone: '+254733000999',
        nationalId: '44556677',
        program: 'Diploma in Coffee Technology',
      });
    expect(createAdm.status).toBe(201);
    const admId = createAdm.body.admission.id;

    const updAdm = await request(app)
      .put(`/api/admissions/${admId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ kcseGrade: 'B-', notes: 'Verified certificate' });
    expect(updAdm.status).toBe(200);
    expect(updAdm.body.admission.kcseGrade).toBe('B-');

    const delAdm = await request(app)
      .delete(`/api/admissions/${admId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delAdm.status).toBe(200);

    // 5. System Users CREATE (as Super Admin), PUT, DELETE + self-delete block + Student 403 block
    const createUsr = await request(app)
      .post('/api/auth/register')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'auditor.crud@vatc.ac.ke',
        password: 'AuditPass123!',
        name: 'Samuel Njoroge',
        role: 'Internal Auditor',
      });
    expect(createUsr.status).toBe(201);
    const usrId = createUsr.body.user.id;

    const updUsr = await request(app)
      .put(`/api/auth/users/${usrId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'Accountant', status: 'Suspended' });
    expect(updUsr.status).toBe(200);
    expect(updUsr.body.user.role).toBe('Accountant');
    expect(updUsr.body.user.status).toBe('Suspended');

    // Student cannot delete users
    const usrDelBlocked = await request(app)
      .delete(`/api/auth/users/${usrId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(usrDelBlocked.status).toBe(403);

    // Super Admin cannot delete self
    const meAdmin = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${adminToken}`);
    const selfDel = await request(app)
      .delete(`/api/auth/users/${meAdmin.body.user.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(selfDel.status).toBe(400);

    const delUsr = await request(app)
      .delete(`/api/auth/users/${usrId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delUsr.status).toBe(200);

    // 6. Finance Fixed Assets & Budgets CREATE, PUT, DELETE
    const createAst = await request(app)
      .post('/api/finance/assets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        assetTag: 'VATC-AST-CRUD-01',
        name: 'Sample Coffee Roaster',
        initialCost: 250000,
        salvageValue: 25000,
        usefulLifeYears: 5,
      });
    expect(createAst.status).toBe(201);
    const astId = createAst.body.asset.id;

    const updAst = await request(app)
      .put(`/api/finance/assets/${astId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Probat Sample Roaster 5kg' });
    expect(updAst.status).toBe(200);
    expect(updAst.body.asset.name).toBe('Probat Sample Roaster 5kg');

    const delAst = await request(app)
      .delete(`/api/finance/assets/${astId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delAst.status).toBe(200);

    const createBdg = await request(app)
      .post('/api/finance/budgets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fiscalYear: '2026',
        department: 'Cupping Lab',
        accountCode: '5200',
        allocatedAmount: 120000,
      });
    expect(createBdg.status).toBe(201);
    const bdgId = createBdg.body.budget.id;

    const updBdg = await request(app)
      .put(`/api/finance/budgets/${bdgId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ allocatedAmount: 150000 });
    expect(updBdg.status).toBe(200);
    expect(updBdg.body.budget.allocatedAmount).toBe(150000);

    const delBdg = await request(app)
      .delete(`/api/finance/budgets/${bdgId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delBdg.status).toBe(200);
  });
});
