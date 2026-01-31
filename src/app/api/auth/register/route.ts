import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth';
import { registerSchema } from '@/lib/validations';
import { prisma, DatabaseService } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid input data',
          errors: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const {
      institutionName,
      institutionCode,
      institutionType,
      adminFirstName,
      adminLastName,
      adminEmail,
      adminPhone,
      password,
    } = validationResult.data;

    // Check if institution code already exists
    const existingInstitution = await prisma.institution.findUnique({
      where: { code: institutionCode },
    });

    if (existingInstitution) {
      return NextResponse.json(
        {
          success: false,
          message: 'Institution code already exists',
        },
        { status: 409 }
      );
    }

    // Check if admin email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: adminEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email address already registered',
        },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await AuthService.hashPassword(password);

    // Create institution and admin user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create institution
      const institution = await tx.institution.create({
        data: {
          name: institutionName,
          code: institutionCode,
          type: institutionType,
          subscriptionPlan: 'basic',
          subscriptionStatus: 'active',
        },
      });

      // Create admin user
      const adminUser = await tx.user.create({
        data: {
          tenantId: institution.id,
          email: adminEmail,
          passwordHash,
          role: 'institution_admin',
          firstName: adminFirstName,
          lastName: adminLastName,
          phone: adminPhone,
          isActive: true,
          emailVerified: true, // Auto-verify for demo purposes
        },
      });

      return { institution, adminUser };
    });

    // Log audit trail
    await DatabaseService.createAuditLog(
      result.institution.id,
      result.adminUser.id,
      'REGISTER',
      'institutions',
      result.institution.id,
      null,
      {
        institutionName,
        institutionCode,
        institutionType,
        adminEmail,
      },
      request.ip,
      request.headers.get('user-agent')
    );

    return NextResponse.json({
      success: true,
      message: 'Institution registered successfully',
      data: {
        institutionId: result.institution.id,
        institutionName: result.institution.name,
        adminUserId: result.adminUser.id,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}