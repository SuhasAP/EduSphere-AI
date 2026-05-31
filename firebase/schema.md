# Firestore Database Schema

This document details the collections, fields, and relationships within the **EduSphere AI** Firestore database.

---

## 1. `users` Collection
Stores authentication profiles and access credentials.
* **Document ID**: `uid` (matching Firebase Auth UID)
```json
{
  "uid": "user_auth_id_123",
  "email": "principal@edusphere.edu",
  "role": "Super Admin", // "Super Admin" | "Department Admin" | "Faculty" | "Student" | "Parent"
  "department": "All", // "Computer Science" | "Information Science" | "Electronics" | "All"
  "displayName": "Dr. Ramesh Kumar",
  "createdAt": "2026-05-30T10:00:00Z"
}
```

---

## 2. `students` Collection
Contains core academic profiles, demographic information, and placement statistics.
* **Document ID**: `student_uid`
```json
{
  "usn": "1RV22CS045",
  "regNo": "REG202209045",
  "fullName": "Suhas Kamath",
  "profilePhoto": "https://firebasestorage.googleapis.com/.../profile.jpg",
  "email": "suhas.kamath@edusphere.edu",
  "phone": "+91 9876543210",
  "dob": "2004-05-15",
  "gender": "Male",
  "bloodGroup": "O+",
  "address": "123, 4th Cross, Jayanagar, Bengaluru, 560041",
  "department": "Computer Science",
  "program": "B.E. Computer Science & Engineering",
  "semester": 6,
  "section": "A",
  "admissionYear": 2022,
  "parentUid": "parent_uid_987",
  "attendancePct": 86.4,
  "cgpa": 8.92,
  "skills": ["TypeScript", "Flutter", "Next.js", "Firebase", "Go"],
  "certifications": ["Google Cloud Certified Professional Cloud Architect", "AWS Developer"],
  "placementStatus": "Placed", // "Placed" | "Unplaced" | "Applied"
  "resumeUrl": "https://firebasestorage.googleapis.com/.../resume.pdf",
  "riskLevel": "Low", // "Low" | "Medium" | "High" (determined by AI forecasting engine)
  "riskScore": 12.5 // Out of 100
}
```

---

## 3. `attendance` Collection
Stores daily and subject-wise logs.
* **Document ID**: Auto-generated
```json
{
  "studentId": "student_uid_123",
  "date": "2026-05-30",
  "subject": "Distributed Systems (CS601)",
  "status": "Present", // "Present" | "Absent" | "Late"
  "facultyId": "faculty_uid_456",
  "timestamp": "2026-05-30T09:15:00Z"
}
```

---

## 4. `academics` Collection
Combines internal marks, assignments, lab work, and semester SGPA logs.
* **Document ID**: Auto-generated or `student_uid_sem_X`
```json
{
  "studentId": "student_uid_123",
  "semester": 6,
  "subjects": {
    "CS601": {
      "name": "Distributed Systems",
      "internalMarks": 45, // Max 50
      "externalMarks": 88, // Max 100
      "attendance": 92.0
    },
    "CS602": {
      "name": "Machine Learning",
      "internalMarks": 42,
      "externalMarks": 85,
      "attendance": 84.0
    }
  },
  "gpa": 8.75,
  "cgpa": 8.92,
  "rank": 3
}
```

---

## 5. `fees` Collection
Monitors outstanding dues, scholarships, and payment statements.
* **Document ID**: `student_uid`
```json
{
  "studentId": "student_uid_123",
  "totalDue": 180000,
  "amountPaid": 120000,
  "pendingDue": 60000,
  "scholarships": ["State Merit Scholarship (20K)"],
  "history": [
    {
      "date": "2026-02-10",
      "amount": 120000,
      "receiptNo": "REC-2026-0921",
      "paymentMethod": "UPI",
      "status": "Success"
    }
  ]
}
```

---

## 6. `placements` Collection
Monitors candidate submissions, job postings, and tracking history.
* **Document ID**: Auto-generated
```json
{
  "studentId": "student_uid_123",
  "applications": [
    {
      "company": "Google",
      "position": "Software Engineering Intern",
      "date": "2026-04-12",
      "status": "Offer Extended", // "Applied" | "Interviewing" | "Rejected" | "Offer Extended"
      "interviewRound": "Completed"
    },
    {
      "company": "Stripe",
      "position": "Frontend Engineer",
      "date": "2026-05-01",
      "status": "Interviewing",
      "interviewRound": "Technical Panel 2"
    }
  ]
}
```

---

## 7. `activity_logs` Collection
Immutable audit trail for monitoring edits to scores, fees, or profiles.
* **Document ID**: Auto-generated
```json
{
  "operatorId": "admin_uid_789",
  "operatorName": "Dean Academic",
  "action": "UPDATE_STUDENT_MARKS",
  "target": "1RV22CS045",
  "timestamp": "2026-05-30T14:10:00Z",
  "description": "Updated external marks for CS601 from 85 to 88 after re-evaluation."
}
```
