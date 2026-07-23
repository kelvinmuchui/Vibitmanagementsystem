import { User, Student } from '../types';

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
