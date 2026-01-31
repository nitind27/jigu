import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma = globalThis.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}

// Database utility functions
export class DatabaseService {
  static async testConnection(): Promise<boolean> {
    try {
      await prisma.$connect();
      console.log('✅ Database connected successfully');
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      return false;
    }
  }

  static async disconnect(): Promise<void> {
    await prisma.$disconnect();
  }

  // Tenant-aware query helpers
  static async findManyWithTenant<T>(
    model: any,
    tenantId: number,
    options: any = {}
  ): Promise<T[]> {
    return await model.findMany({
      where: {
        tenantId,
        ...options.where,
      },
      ...options,
    });
  }

  static async findUniqueWithTenant<T>(
    model: any,
    tenantId: number,
    where: any,
    options: any = {}
  ): Promise<T | null> {
    return await model.findUnique({
      where: {
        tenantId,
        ...where,
      },
      ...options,
    });
  }

  static async createWithTenant<T>(
    model: any,
    tenantId: number,
    data: any
  ): Promise<T> {
    return await model.create({
      data: {
        tenantId,
        ...data,
      },
    });
  }

  static async updateWithTenant<T>(
    model: any,
    tenantId: number,
    where: any,
    data: any
  ): Promise<T> {
    return await model.update({
      where: {
        tenantId,
        ...where,
      },
      data,
    });
  }

  static async deleteWithTenant<T>(
    model: any,
    tenantId: number,
    where: any
  ): Promise<T> {
    return await model.delete({
      where: {
        tenantId,
        ...where,
      },
    });
  }

  // Pagination helper
  static async paginate<T>(
    model: any,
    tenantId: number,
    page: number = 1,
    limit: number = 10,
    options: any = {}
  ): Promise<{
    data: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const skip = (page - 1) * limit;
    
    const [data, total] = await Promise.all([
      model.findMany({
        where: {
          tenantId,
          ...options.where,
        },
        skip,
        take: limit,
        ...options,
      }),
      model.count({
        where: {
          tenantId,
          ...options.where,
        },
      }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Bulk operations
  static async bulkCreate<T>(
    model: any,
    tenantId: number,
    data: any[]
  ): Promise<{ count: number }> {
    const dataWithTenant = data.map(item => ({
      tenantId,
      ...item,
    }));

    return await model.createMany({
      data: dataWithTenant,
      skipDuplicates: true,
    });
  }

  // Transaction helper
  static async transaction<T>(
    operations: ((prisma: PrismaClient) => Promise<T>)[]
  ): Promise<T[]> {
    return await prisma.$transaction(operations);
  }

  // Search helper
  static async search<T>(
    model: any,
    tenantId: number,
    searchFields: string[],
    searchTerm: string,
    options: any = {}
  ): Promise<T[]> {
    const searchConditions = searchFields.map(field => ({
      [field]: {
        contains: searchTerm,
        mode: 'insensitive' as const,
      },
    }));

    return await model.findMany({
      where: {
        tenantId,
        OR: searchConditions,
        ...options.where,
      },
      ...options,
    });
  }

  // Audit log helper
  static async createAuditLog(
    tenantId: number,
    userId: number,
    action: string,
    tableName: string,
    recordId?: number,
    oldValues?: any,
    newValues?: any,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        action,
        tableName,
        recordId,
        oldValues,
        newValues,
        ipAddress,
        userAgent,
      },
    });
  }
}

export default prisma;