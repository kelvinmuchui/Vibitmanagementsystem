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
  const emptyStudent: Student = {
    id: activeUser?.id || '',
    regNo: activeUser?.studentRegNo || 'Unassigned',
    fullName: activeUser?.name || 'Trainee Profile',
    gender: 'Female',
    nationalId: '',
    phone: activeUser?.phone || '',
    email: activeUser?.email || '',
    dateOfBirth: '',
    cbetLevel: 'Level 6 (Diploma)',
    program: 'Not Enrolled',
    department: activeUser?.department || 'Coffee Technology & Agronomy',
    semester: 'Unassigned',
    status: 'Active',
    totalFees: 0,
    paidFees: 0,
    feeBalance: 0,
    gpa: 0,
    admissionDate: '',
    photoUrl: '',
    guardianName: '',
    guardianPhone: '',
    medicalConditions: 'None',
    qrCodeData: activeUser?.studentRegNo || ''
  };

  if (!activeUser || !students || students.length === 0) {
    return emptyStudent;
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

  // 4. For non-student staff previews use first enrolled student if available, otherwise zeroed profile
  if (activeUser.role !== 'Student' && students[0]) {
    return students[0];
  }
  return emptyStudent;
};
