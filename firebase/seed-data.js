/**
 * EduSphere AI - Database Seeding Helper
 * Use this script to pre-populate Cloud Firestore with mock accounts,
 * student profiles, grades, attendances, placements, and logs.
 */

const mockUsers = [
  {
    uid: "admin_dev_1",
    email: "admin@edusphere.edu",
    role: "Super Admin",
    department: "All",
    displayName: "Dr. Arthur Vance (Super Admin)"
  },
  {
    uid: "faculty_cs_1",
    email: "faculty.cs@edusphere.edu",
    role: "Faculty",
    department: "Computer Science",
    displayName: "Prof. Sarah Connor"
  },
  {
    uid: "student_cs_1",
    email: "student@edusphere.edu",
    role: "Student",
    department: "Computer Science",
    displayName: "Alex Rivera"
  },
  {
    uid: "parent_cs_1",
    email: "parent@edusphere.edu",
    role: "Parent",
    department: "Computer Science",
    displayName: "Marcus Rivera"
  }
];

const mockStudents = [
  {
    uid: "student_cs_1",
    usn: "1RV22CS001",
    regNo: "REG202209001",
    fullName: "Alex Rivera",
    email: "student@edusphere.edu",
    phone: "+1 (555) 019-2834",
    dob: "2004-03-12",
    gender: "Non-Binary",
    bloodGroup: "A-",
    address: "742 Evergreen Terrace, Sector 4, Metro City",
    department: "Computer Science",
    program: "B.E. Computer Science & Engineering",
    semester: 6,
    section: "A",
    admissionYear: 2022,
    parentUid: "parent_cs_1",
    attendancePct: 92.5,
    cgpa: 9.12,
    skills: ["React", "TypeScript", "Python", "Tailwind CSS", "PyTorch"],
    certifications: ["TensorFlow Developer Certificate", "Oracle Java SE 11"],
    placementStatus: "Placed",
    profilePhoto: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&fit=crop&q=80",
    resumeUrl: "https://edusphere.edu/resumes/alex_rivera_resume.pdf",
    riskLevel: "Low",
    riskScore: 4.8
  },
  {
    uid: "student_cs_2",
    usn: "1RV22CS014",
    regNo: "REG202209014",
    fullName: "Jordan Lee",
    email: "jordan.lee@edusphere.edu",
    phone: "+1 (555) 014-9844",
    dob: "2004-09-22",
    gender: "Female",
    bloodGroup: "O+",
    address: "421 Baker St, Sector 12, West End",
    department: "Computer Science",
    program: "B.E. Computer Science & Engineering",
    semester: 6,
    section: "B",
    admissionYear: 2022,
    parentUid: "parent_cs_2",
    attendancePct: 71.2,
    cgpa: 5.85,
    skills: ["HTML", "CSS", "C++"],
    certifications: [],
    placementStatus: "Unplaced",
    profilePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&fit=crop&q=80",
    resumeUrl: "",
    riskLevel: "High",
    riskScore: 78.4
  },
  {
    uid: "student_ec_1",
    usn: "1RV22EC009",
    regNo: "REG202209302",
    fullName: "Nikhil Rao",
    email: "nikhil.rao@edusphere.edu",
    phone: "+1 (555) 012-3211",
    dob: "2003-12-05",
    gender: "Male",
    bloodGroup: "B+",
    address: "99 Park Avenue, Block C, Outer Ring Rd",
    department: "Electronics",
    program: "B.E. Electronics & Communication",
    semester: 6,
    section: "A",
    admissionYear: 2022,
    parentUid: "parent_ec_1",
    attendancePct: 81.8,
    cgpa: 7.42,
    skills: ["Embedded C", "VHDL", "Arduino", "MATLAB"],
    certifications: ["Verilog Certified Designer"],
    placementStatus: "Applied",
    profilePhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&fit=crop&q=80",
    resumeUrl: "https://edusphere.edu/resumes/nikhil_rao_resume.pdf",
    riskLevel: "Medium",
    riskScore: 32.1
  }
];

const mockAttendance = [
  { studentId: "student_cs_1", date: "2026-05-25", subject: "Distributed Systems (CS601)", status: "Present" },
  { studentId: "student_cs_1", date: "2026-05-26", subject: "Distributed Systems (CS601)", status: "Present" },
  { studentId: "student_cs_1", date: "2026-05-27", subject: "Distributed Systems (CS601)", status: "Present" },
  { studentId: "student_cs_2", date: "2026-05-25", subject: "Distributed Systems (CS601)", status: "Absent" },
  { studentId: "student_cs_2", date: "2026-05-26", subject: "Distributed Systems (CS601)", status: "Absent" },
  { studentId: "student_cs_2", date: "2026-05-27", subject: "Distributed Systems (CS601)", status: "Present" }
];

const mockAcademics = [
  {
    studentId: "student_cs_1",
    semester: 6,
    subjects: {
      "CS601": { name: "Distributed Systems", internalMarks: 48, externalMarks: 94, attendance: 95.0 },
      "CS602": { name: "Machine Learning", internalMarks: 47, externalMarks: 90, attendance: 90.0 }
    },
    gpa: 9.35,
    cgpa: 9.12,
    rank: 1
  },
  {
    studentId: "student_cs_2",
    semester: 6,
    subjects: {
      "CS601": { name: "Distributed Systems", internalMarks: 24, externalMarks: 48, attendance: 70.0 },
      "CS602": { name: "Machine Learning", internalMarks: 28, externalMarks: 52, attendance: 72.4 }
    },
    gpa: 5.40,
    cgpa: 5.85,
    rank: 45
  }
];

const mockFees = [
  {
    studentId: "student_cs_1",
    totalDue: 180000,
    amountPaid: 180000,
    pendingDue: 0,
    scholarships: ["State Merit Scholarship (25K)"],
    history: [
      { date: "2026-01-15", amount: 155000, receiptNo: "REC-2026-1049", paymentMethod: "NetBanking", status: "Success" }
    ]
  },
  {
    studentId: "student_cs_2",
    totalDue: 180000,
    amountPaid: 90000,
    pendingDue: 90000,
    scholarships: [],
    history: [
      { date: "2026-01-28", amount: 90000, receiptNo: "REC-2026-1082", paymentMethod: "Card Payment", status: "Success" }
    ]
  }
];

const mockPlacements = [
  {
    studentId: "student_cs_1",
    applications: [
      { company: "Stripe", position: "Software Engineer", date: "2026-04-10", status: "Offer Extended", interviewRound: "Completed" },
      { company: "Google", position: "Frontend Intern", date: "2026-03-12", status: "Rejected", interviewRound: "System Design" }
    ]
  },
  {
    studentId: "student_cs_2",
    applications: [
      { company: "Infosys", position: "System Associate", date: "2026-05-14", status: "Applied", interviewRound: "Awaiting Assessment" }
    ]
  }
];

module.exports = {
  mockUsers,
  mockStudents,
  mockAttendance,
  mockAcademics,
  mockFees,
  mockPlacements
};
