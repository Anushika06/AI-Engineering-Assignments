// Crestview University policy handbook (fictional data, all money in INR).
// This file is the ONLY source of truth for the helpdesk agent.

export const POLICY_CATEGORIES = ['library', 'examinations', 'scholarships', 'transport', 'attendance', 'grievance'];

export const campusPolicies = {
  library: [
    {
      id: 'LIB-01',
      title: 'Borrowing limits and loan period',
      keywords: ['borrow', 'loan', 'issue', 'books', 'limit', 'renew', 'renewal'],
      details:
        'Undergraduate students may borrow 4 books for 14 days; postgraduate students 6 books for 21 days; research scholars 10 books for 30 days. Each book can be renewed twice online if no one has reserved it.',
    },
    {
      id: 'LIB-02',
      title: 'Late fines and lost books',
      keywords: ['fine', 'late', 'overdue', 'lost', 'damage', 'penalty'],
      details:
        'Overdue fine is INR 2 per book per day, capped at the price of the book. A lost or damaged book must be replaced with the same edition or paid for at current price plus INR 100 processing fee. Borrowing is blocked while fines exceed INR 200.',
    },
    {
      id: 'LIB-03',
      title: 'Opening hours',
      keywords: ['hours', 'timing', 'open', 'close', 'sunday', 'exam', 'reading room'],
      details:
        'Central Library: Monday to Saturday 8:00 AM to 10:00 PM, Sunday 10:00 AM to 4:00 PM. During end-semester examinations the 24-hour reading room on the ground floor stays open. Closed on national holidays.',
    },
    {
      id: 'LIB-04',
      title: 'Digital resources and remote access',
      keywords: ['digital', 'journal', 'ebook', 'e-book', 'remote', 'login', 'database', 'access'],
      details:
        'Students can access e-journals and e-books from off campus with their university email ID through the library portal. Access credentials are the same as the student ERP login. Printing is INR 1 per page and scanning is free.',
    },
  ],

  examinations: [
    {
      id: 'EXM-01',
      title: 'Examination fee and form submission',
      keywords: ['fee', 'form', 'registration', 'apply', 'deadline', 'late fee'],
      details:
        'End-semester exam form must be submitted on the ERP portal at least 21 days before the first paper. Exam fee is INR 1,200 per semester for undergraduate and INR 1,500 for postgraduate programmes. Late submission within 7 days adds INR 500; after that the form is not accepted.',
    },
    {
      id: 'EXM-02',
      title: 'Eligibility to appear',
      keywords: ['eligible', 'eligibility', 'detained', 'attendance', 'condonation', 'admit card', 'hall ticket'],
      details:
        'A student needs at least 75% attendance in each course to receive the admit card. Students with 65-74% attendance may apply for condonation with a valid reason (see attendance policy). Admit cards are released on the ERP portal 7 days before the exams.',
    },
    {
      id: 'EXM-03',
      title: 'Revaluation and re-totalling',
      keywords: ['revaluation', 're-evaluation', 'recheck', 'retotal', 'marks', 'result', 'photocopy'],
      details:
        'Students may apply within 10 days of result declaration. Re-totalling costs INR 300 per paper; revaluation costs INR 800 per paper; obtaining a photocopy of the answer script costs INR 500. If revaluation raises marks by 10% or more, the fee is refunded.',
    },
    {
      id: 'EXM-04',
      title: 'Supplementary and backlog exams',
      keywords: ['supplementary', 'backlog', 'arrear', 'fail', 'reappear', 'improvement'],
      details:
        'Supplementary exams are held within 45 days of the result. The fee is INR 700 per paper. A student may attempt a failed paper up to 4 times in total. Improvement attempts are allowed once per paper and the better score counts.',
    },
    {
      id: 'EXM-05',
      title: 'Conduct rules and re-scheduling',
      keywords: ['conduct', 'unfair', 'malpractice', 'phone', 'id card', 'clash', 'medical', 'postpone'],
      details:
        'Candidates must carry the admit card and university ID. Mobile phones and smart watches are not permitted in the hall. A medical emergency during exams can be reported to the Controller of Examinations within 48 hours with a hospital certificate to request a special exam.',
    },
  ],

  scholarships: [
    {
      id: 'SCH-01',
      title: 'Merit scholarship',
      keywords: ['merit', 'topper', 'cgpa', 'gpa', 'tuition', 'waiver', 'top'],
      details:
        'Students with CGPA of 9.0 or above in the previous year receive a 50% tuition waiver; CGPA 8.5 to 8.99 receives 25%. The waiver is renewed each year if the CGPA is maintained and there are no active backlogs. Applications open in July on the ERP portal.',
    },
    {
      id: 'SCH-02',
      title: 'Need-based financial aid',
      keywords: ['need', 'income', 'financial', 'aid', 'family', 'economic', 'fee support'],
      details:
        'Students whose annual family income is below INR 4,50,000 may apply for a need-based grant of up to INR 60,000 per year. Required documents: income certificate issued in the last 6 months, previous marksheet and bank passbook copy. Decisions are announced within 30 days of the deadline.',
    },
    {
      id: 'SCH-03',
      title: 'Sports and cultural scholarships',
      keywords: ['sports', 'cultural', 'national', 'state', 'athlete', 'music', 'dance', 'medal'],
      details:
        'Students who have represented the state or country in recognised competitions can receive a scholarship of INR 25,000 to INR 75,000 per year depending on the level. A certificate from the competent authority and a recommendation from the Director of Sports are required.',
    },
    {
      id: 'SCH-04',
      title: 'Application deadlines and renewal',
      keywords: ['deadline', 'last date', 'renew', 'apply', 'date', 'documents', 'disbursal'],
      details:
        'Fresh applications close on 31 August; renewals close on 15 September. Approved amounts are credited directly to the tuition account in two instalments (October and February). Incomplete applications are not considered.',
    },
  ],

  transport: [
    {
      id: 'TRN-01',
      title: 'Bus pass fees',
      keywords: ['bus', 'pass', 'fee', 'cost', 'charges', 'semester', 'monthly'],
      details:
        'Semester bus pass is INR 8,500 for routes up to 15 km, INR 11,000 for 15-30 km and INR 14,500 for above 30 km. A monthly pass is available at INR 2,200 for routes up to 15 km. The fee is non-refundable after the first month.',
    },
    {
      id: 'TRN-02',
      title: 'Routes and timings',
      keywords: ['route', 'timing', 'schedule', 'stop', 'pickup', 'morning', 'evening', 'time'],
      details:
        'Twelve routes cover the city. Morning buses leave the pick-up points between 6:45 AM and 7:45 AM and reach campus by 8:30 AM. Evening return buses leave campus at 4:30 PM and 6:00 PM. The revised route list is published on the transport notice board each semester.',
    },
    {
      id: 'TRN-03',
      title: 'Parking on campus',
      keywords: ['parking', 'two wheeler', 'bike', 'scooter', 'car', 'sticker', 'vehicle'],
      details:
        'Students may park two-wheelers in the designated lot with a parking sticker costing INR 600 per year. Four-wheelers need prior approval from the Transport Officer. A valid licence and vehicle registration copy are required.',
    },
    {
      id: 'TRN-04',
      title: 'Changing routes or cancelling a pass',
      keywords: ['change', 'cancel', 'refund', 'switch', 'lost pass', 'duplicate'],
      details:
        'Route changes are allowed once per semester by written request to the Transport Office with INR 200 administrative fee. A duplicate pass for a lost one costs INR 300.',
    },
  ],

  attendance: [
    {
      id: 'ATT-01',
      title: 'Minimum attendance requirement',
      keywords: ['minimum', '75', 'percent', 'required', 'requirement', 'shortage', 'eligible'],
      details:
        'A minimum of 75% attendance is required in every course (theory and lab counted separately). Attendance is updated weekly on the ERP portal.',
    },
    {
      id: 'ATT-02',
      title: 'Condonation of shortage',
      keywords: ['condonation', 'condone', 'shortage', 'medical', 'excuse', 'relaxation', 'fee'],
      details:
        'Students with 65% to 74% attendance can apply to the Dean of Academics for condonation with supporting documents (medical certificate or official duty letter). The condonation fee is INR 500 per course. Attendance below 65% cannot be condoned and the student must repeat the course.',
    },
    {
      id: 'ATT-03',
      title: 'Duty leave for university events',
      keywords: ['duty leave', 'event', 'sports', 'fest', 'competition', 'representing', 'od'],
      details:
        'Students representing the university can receive duty leave of up to 10 days per semester when the faculty coordinator approves the list at least 3 days in advance. Duty leave is counted as present.',
    },
    {
      id: 'ATT-04',
      title: 'Medical leave',
      keywords: ['medical', 'sick', 'illness', 'hospital', 'certificate', 'leave', 'absent'],
      details:
        'Medical leave must be reported to the class coordinator within 3 working days of returning, with a certificate from a registered practitioner. Approved medical leave supports a condonation request but is not automatically counted as present.',
    },
  ],

  grievance: [
    {
      id: 'GRV-01',
      title: 'How to file a grievance',
      keywords: ['file', 'complaint', 'submit', 'lodge', 'register', 'how', 'portal', 'form'],
      details:
        'Complaints can be filed on the Student Grievance Portal, by email to grievance@crestview.example or in person at the Student Affairs Office (Admin Block, Room 14). Each complaint receives an acknowledgement within 2 working days.',
    },
    {
      id: 'GRV-02',
      title: 'Resolution timeline and escalation',
      keywords: ['timeline', 'days', 'escalate', 'appeal', 'dean', 'committee', 'unresolved', 'resolve'],
      details:
        'The Grievance Cell aims to resolve complaints within 15 working days. If unresolved, the student may appeal to the Dean of Student Affairs within 7 days, and then to the Grievance Appellate Committee, whose decision is final within 30 days.',
    },
    {
      id: 'GRV-03',
      title: 'Harassment and ragging complaints',
      keywords: ['harassment', 'ragging', 'discrimination', 'safety', 'icc', 'anti-ragging', 'bullying'],
      details:
        'Harassment complaints go to the Internal Complaints Committee (icc@crestview.example) and ragging complaints to the Anti-Ragging Squad (helpline 1800-555-0199, 24x7). These cases are handled confidentially and are investigated within 10 working days.',
    },
  ],
};
