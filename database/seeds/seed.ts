import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create sample institution
  const institution = await prisma.institution.upsert({
    where: { code: 'DEMO' },
    update: {},
    create: {
      name: 'Demo Educational Institution',
      code: 'DEMO',
      type: 'college',
      address: '123 Education Street, Learning City, LC 12345',
      phone: '+1234567890',
      email: 'info@demo.edu',
      website: 'https://demo.edu',
      subscriptionPlan: 'premium',
      subscriptionStatus: 'active',
    },
  });

  console.log('✅ Created institution:', institution.name);

  // Hash passwords
  const adminPassword = await bcrypt.hash('admin123', 12);
  const facultyPassword = await bcrypt.hash('faculty123', 12);
  const studentPassword = await bcrypt.hash('student123', 12);
  const parentPassword = await bcrypt.hash('parent123', 12);

  // Create users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@demo.edu' },
    update: {},
    create: {
      tenantId: institution.id,
      email: 'admin@demo.edu',
      passwordHash: adminPassword,
      role: 'institution_admin',
      firstName: 'John',
      lastName: 'Admin',
      phone: '+1234567891',
      isActive: true,
      emailVerified: true,
    },
  });

  const facultyUser = await prisma.user.upsert({
    where: { email: 'faculty@demo.edu' },
    update: {},
    create: {
      tenantId: institution.id,
      email: 'faculty@demo.edu',
      passwordHash: facultyPassword,
      role: 'faculty',
      firstName: 'Jane',
      lastName: 'Professor',
      phone: '+1234567892',
      isActive: true,
      emailVerified: true,
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: 'student@demo.edu' },
    update: {},
    create: {
      tenantId: institution.id,
      email: 'student@demo.edu',
      passwordHash: studentPassword,
      role: 'student',
      firstName: 'Alice',
      lastName: 'Student',
      phone: '+1234567893',
      isActive: true,
      emailVerified: true,
    },
  });

  const parentUser = await prisma.user.upsert({
    where: { email: 'parent@demo.edu' },
    update: {},
    create: {
      tenantId: institution.id,
      email: 'parent@demo.edu',
      passwordHash: parentPassword,
      role: 'parent',
      firstName: 'Bob',
      lastName: 'Parent',
      phone: '+1234567894',
      isActive: true,
      emailVerified: true,
    },
  });

  console.log('✅ Created users');

  // Create department
  const department = await prisma.department.upsert({
    where: { 
      tenantId_code: {
        tenantId: institution.id,
        code: 'CSE'
      }
    },
    update: {},
    create: {
      tenantId: institution.id,
      name: 'Computer Science & Engineering',
      code: 'CSE',
      headId: facultyUser.id,
      description: 'Department of Computer Science and Engineering',
    },
  });

  console.log('✅ Created department:', department.name);

  // Create faculty record
  const faculty = await prisma.faculty.upsert({
    where: { userId: facultyUser.id },
    update: {},
    create: {
      tenantId: institution.id,
      userId: facultyUser.id,
      employeeId: 'FAC001',
      departmentId: department.id,
      designation: 'Assistant Professor',
      qualification: 'M.Tech in Computer Science',
      experienceYears: 5,
      specialization: 'Software Engineering, Database Systems',
      joiningDate: new Date('2020-01-15'),
      salary: 75000,
      status: 'active',
    },
  });

  console.log('✅ Created faculty record');

  // Create course
  const course = await prisma.course.upsert({
    where: {
      tenantId_code: {
        tenantId: institution.id,
        code: 'BTECH_CSE'
      }
    },
    update: {},
    create: {
      tenantId: institution.id,
      departmentId: department.id,
      name: 'Bachelor of Technology in Computer Science',
      code: 'BTECH_CSE',
      durationYears: 4,
      totalSemesters: 8,
      description: 'Four-year undergraduate program in Computer Science and Engineering',
    },
  });

  console.log('✅ Created course:', course.name);

  // Create student record
  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      tenantId: institution.id,
      userId: studentUser.id,
      studentId: 'STU001',
      courseId: course.id,
      batchYear: 2024,
      currentSemester: 1,
      admissionDate: new Date('2024-08-01'),
      dateOfBirth: new Date('2005-03-15'),
      gender: 'female',
      bloodGroup: 'O+',
      address: '456 Student Lane, Campus City, CC 54321',
      guardianName: 'Bob Parent',
      guardianPhone: '+1234567894',
      guardianEmail: 'parent@demo.edu',
      emergencyContact: '+1234567895',
      status: 'active',
    },
  });

  console.log('✅ Created student record');

  // Create subjects
  const subjects = await Promise.all([
    prisma.subject.upsert({
      where: {
        tenantId_code_semester: {
          tenantId: institution.id,
          code: 'CS101',
          semester: 1
        }
      },
      update: {},
      create: {
        tenantId: institution.id,
        courseId: course.id,
        name: 'Programming Fundamentals',
        code: 'CS101',
        semester: 1,
        credits: 4,
        type: 'theory',
        description: 'Introduction to programming concepts and problem-solving',
      },
    }),
    prisma.subject.upsert({
      where: {
        tenantId_code_semester: {
          tenantId: institution.id,
          code: 'CS102',
          semester: 1
        }
      },
      update: {},
      create: {
        tenantId: institution.id,
        courseId: course.id,
        name: 'Programming Lab',
        code: 'CS102',
        semester: 1,
        credits: 2,
        type: 'practical',
        description: 'Hands-on programming exercises and projects',
      },
    }),
    prisma.subject.upsert({
      where: {
        tenantId_code_semester: {
          tenantId: institution.id,
          code: 'MA101',
          semester: 1
        }
      },
      update: {},
      create: {
        tenantId: institution.id,
        courseId: course.id,
        name: 'Engineering Mathematics I',
        code: 'MA101',
        semester: 1,
        credits: 4,
        type: 'theory',
        description: 'Calculus, Linear Algebra, and Differential Equations',
      },
    }),
  ]);

  console.log('✅ Created subjects');

  // Create classes
  const classes = await Promise.all(
    subjects.map((subject) =>
      prisma.class.create({
        data: {
          tenantId: institution.id,
          subjectId: subject.id,
          facultyId: faculty.id,
          courseId: course.id,
          semester: 1,
          batchYear: 2024,
          academicYear: '2024-2025',
          roomNumber: 'Room-101',
        },
      })
    )
  );

  console.log('✅ Created classes');

  // Create fee structure
  const feeStructure = await prisma.feeStructure.create({
    data: {
      tenantId: institution.id,
      courseId: course.id,
      semester: 1,
      academicYear: '2024-2025',
      tuitionFee: 50000,
      labFee: 5000,
      libraryFee: 2000,
      sportsFee: 1000,
      otherFees: 2000,
      dueDate: new Date('2024-09-30'),
    },
  });

  console.log('✅ Created fee structure');

  // Create sample attendance records
  const today = new Date();
  const attendanceRecords = [];
  
  for (let i = 0; i < 10; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    for (const classRecord of classes) {
      attendanceRecords.push({
        tenantId: institution.id,
        classId: classRecord.id,
        studentId: student.id,
        date: date,
        status: Math.random() > 0.2 ? 'present' : 'absent',
        markedBy: faculty.userId,
        markedAt: new Date(date.getTime() + 9 * 60 * 60 * 1000), // 9 AM
      });
    }
  }

  await prisma.attendance.createMany({
    data: attendanceRecords,
    skipDuplicates: true,
  });

  console.log('✅ Created attendance records');

  // Create sample exam
  const exam = await prisma.exam.create({
    data: {
      tenantId: institution.id,
      name: 'Mid-Semester Examination',
      type: 'internal',
      courseId: course.id,
      semester: 1,
      academicYear: '2024-2025',
      startDate: new Date('2024-10-15'),
      endDate: new Date('2024-10-25'),
      status: 'completed',
      createdBy: adminUser.id,
    },
  });

  // Create exam results
  const examResults = subjects.map((subject) => ({
    tenantId: institution.id,
    examId: exam.id,
    studentId: student.id,
    subjectId: subject.id,
    marksObtained: Math.floor(Math.random() * 30) + 70, // 70-100 marks
    maxMarks: 100,
    grade: 'A',
    remarks: 'Good performance',
  }));

  await prisma.examResult.createMany({
    data: examResults,
  });

  console.log('✅ Created exam and results');

  // Create sample notification
  await prisma.notification.create({
    data: {
      tenantId: institution.id,
      title: 'Welcome to ProERP!',
      message: 'Your institution has been successfully set up. Explore all the features and start managing your academic operations efficiently.',
      type: 'success',
      targetRole: 'all',
      createdBy: adminUser.id,
    },
  });

  console.log('✅ Created sample notification');

  console.log('🎉 Database seeding completed successfully!');
  console.log('\n📋 Demo Accounts:');
  console.log('Institution Admin: admin@demo.edu / admin123');
  console.log('Faculty: faculty@demo.edu / faculty123');
  console.log('Student: student@demo.edu / student123');
  console.log('Parent: parent@demo.edu / parent123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });