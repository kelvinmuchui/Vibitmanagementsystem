import { User, Student } from '../types';

export const COURSE_CODE_MAP: Record<string, string> = {
  'Mixology': 'MC',
  'Coffee Barista skills': 'BAR',
  'Coffee Barista Skills': 'BAR',
  'Barista': 'BAR',
  'Agripreneurship': 'AGP',
  'Coffee Agronomy': 'CAG',
  'Coffee cupping and technology': 'CCT',
  'Coffee Cupping and Technology': 'CCT',
  'Coffee Roasting': 'CFR',
  'Certificate in Ai in coffee industry': 'AIC',
  'Certificate in AI in Coffee Industry': 'AIC',
  'Certificate in Co-operative Management': 'CCM',
  'Diploma in Co-operative Management': 'DCM',
};

export const getCourseCode = (courseTitleOrCode: string, customCode?: string): string => {
  if (customCode && customCode.trim()) return customCode.trim().toUpperCase();
  if (COURSE_CODE_MAP[courseTitleOrCode]) return COURSE_CODE_MAP[courseTitleOrCode];

  // Check if courseTitleOrCode itself is already a short code like MC, BAR, AGP etc.
  if (courseTitleOrCode && courseTitleOrCode.length <= 4 && courseTitleOrCode === courseTitleOrCode.toUpperCase()) {
    return courseTitleOrCode;
  }

  const titleLower = (courseTitleOrCode || '').toLowerCase();
  if (titleLower.includes('mixology')) return 'MC';
  if (titleLower.includes('barista')) return 'BAR';
  if (titleLower.includes('agripreneurship')) return 'AGP';
  if (titleLower.includes('agronomy')) return 'CAG';
  if (titleLower.includes('cupping')) return 'CCT';
  if (titleLower.includes('roasting')) return 'CFR';
  if (titleLower.includes('ai in coffee') || titleLower.includes('ai in')) return 'AIC';
  if (titleLower.includes('certificate') && titleLower.includes('co-operative')) return 'CCM';
  if (titleLower.includes('diploma') && titleLower.includes('co-operative')) return 'DCM';

  // Fallback initials
  const words = courseTitleOrCode.split(' ').filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return (courseTitleOrCode || 'CFT').slice(0, 3).toUpperCase();
};

export const generateVBITRegNo = (courseTitleOrCode: string, existingStudents: Student[] = []): string => {
  const currentYear = new Date().getFullYear();
  const code = getCourseCode(courseTitleOrCode);
  const prefix = `VATC/${code}/`;
  const suffix = `/${currentYear}`;

  let maxSeq = 0;
  if (Array.isArray(existingStudents)) {
    existingStudents.forEach(s => {
      if (s.regNo) {
        // match VATC/<CODE>/<SEQ>/<YEAR>
        const parts = s.regNo.split('/');
        if (parts.length >= 4 && parts[0] === 'VATC' && parts[1] === code) {
          const num = parseInt(parts[2], 10);
          if (!isNaN(num) && num > maxSeq) {
            maxSeq = num;
          }
        }
      }
    });
  }

  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `VATC/${code}/${nextSeq}/${currentYear}`;
};

export const getActiveStudent = (activeUser: User | null, students: Student[]): Student => {
  const defaultStudent: Student = {
    id: 'std-101',
    regNo: 'VBIT/CFT/2025/0014',
    fullName: activeUser?.name || 'Faith Mutua',
    gender: 'Female',
    nationalId: '38920194',
    phone: activeUser?.phone || '+254 745 612 003',
    email: activeUser?.email || 'faith.mutua@student.vbit.ac.ke',
    dateOfBirth: '2003-05-14',
    cbetLevel: 'Level 6 (Diploma)',
    program: 'Diploma in Coffee Technology & Processing',
    department: 'Coffee Technology & Agronomy',
    semester: 'Year 2 - Semester 1',
    status: 'Active',
    totalFees: 68000,
    paidFees: 68000,
    feeBalance: 0,
    gpa: 3.82,
    admissionDate: '2024-01-15',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
    guardianName: 'Peter Mutua',
    guardianPhone: '+254 722 890 112',
    medicalConditions: 'None',
    qrCodeData: 'VBIT-STD-2025-FAITH-MUTUA-L6'
  };

  if (!activeUser || !students || students.length === 0) {
    return defaultStudent;
  }

  // 1. Match by studentRegNo if set on activeUser
  if (activeUser.studentRegNo) {
    const byReg = students.find(s => s.regNo === activeUser.studentRegNo);
    if (byReg) return byReg;
  }

  // 2. Match by Email
  if (activeUser.email) {
    const byEmail = students.find(
      s => s.email && s.email.toLowerCase() === activeUser.email.toLowerCase()
    );
    if (byEmail) return byEmail;
  }

  // 3. Match by Name
  if (activeUser.name) {
    const byName = students.find(
      s => s.fullName && s.fullName.toLowerCase() === activeUser.name.toLowerCase()
    );
    if (byName) return byName;
  }

  // 4. Fallback to first student or default
  return students[0] || defaultStudent;
};
