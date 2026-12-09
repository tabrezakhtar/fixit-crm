import { RepairJobPriority, Prisma } from '../generated/prisma/client';
import { prisma } from './prisma';
import { createRepairJob, setRepairJobArchived, updateRepairJob } from './repair-jobs';

jest.mock('server-only', () => ({}));
jest.mock('next/cache', () => ({ cacheLife: jest.fn() }));
jest.mock('./prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
    customer: { findFirst: jest.fn(), create: jest.fn() },
    repairJob: { findMany: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
  },
}));

const transaction = {
  customer: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
  repairJob: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
} as unknown as Prisma.TransactionClient;

describe('createRepairJob', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(prisma.$transaction).mockImplementation(async (operation) => {
      if (typeof operation !== 'function') {
        throw new Error('Expected a transaction callback.');
      }
      return operation(transaction);
    });
  });

  describe('updateRepairJob', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      jest.mocked(prisma.$transaction).mockImplementation(async (operation) => {
        if (typeof operation !== 'function') {
          throw new Error('Expected a transaction callback.');
        }
        return operation(transaction);
      });
    });

    it('updates associated customer and repair job fields transactionally', async () => {
      jest
        .mocked(transaction.repairJob.findUnique)
        .mockResolvedValue({ customerId: BigInt(17) } as never);

      await expect(
        updateRepairJob('RJ-AB1234', {
          customerFirstName: 'Alex',
          customerLastName: 'Jones',
          customerEmail: 'alex@example.com',
          phoneNumber: '020 1234 5678',
          equipmentType: 'Laptop',
          issueDescription: 'New issue',
          estimatedCost: 25.5,
          priority: RepairJobPriority.High,
        })
      ).resolves.toBe('RJ-AB1234');

      expect(transaction.customer.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: BigInt(17) },
          data: expect.objectContaining({
            firstName: 'Alex',
            lastName: 'Jones',
            email: 'alex@example.com',
            phone: '020 1234 5678',
          }),
        })
      );
      expect(transaction.repairJob.update).toHaveBeenCalledWith({
        where: { reference: 'RJ-AB1234' },
        data: {
          equipment: 'Laptop',
          issue: 'New issue',
          priority: RepairJobPriority.High,
          estimatedCostPence: 2550,
        },
      });
    });

    it('returns null when the job does not exist', async () => {
      jest.mocked(transaction.repairJob.findUnique).mockResolvedValue(null);

      await expect(
        updateRepairJob('RJ-MISSING', {
          customerFirstName: 'Alex',
          customerLastName: 'Jones',
          customerEmail: 'alex@example.com',
          phoneNumber: '020 1234 5678',
          equipmentType: 'Laptop',
          issueDescription: 'New issue',
          estimatedCost: 25.5,
          priority: RepairJobPriority.High,
        })
      ).resolves.toBeNull();
      expect(transaction.customer.update).not.toHaveBeenCalled();
    });
  });

  describe('setRepairJobArchived', () => {
    it('saves archive and unarchive states', async () => {
      jest.mocked(prisma.repairJob.updateMany).mockResolvedValue({ count: 1 } as never);

      await expect(setRepairJobArchived('RJ-AB1234', true)).resolves.toBe(true);
      await expect(setRepairJobArchived('RJ-AB1234', false)).resolves.toBe(true);
      expect(prisma.repairJob.updateMany).toHaveBeenNthCalledWith(1, {
        where: { reference: 'RJ-AB1234' },
        data: { archived: true },
      });
      expect(prisma.repairJob.updateMany).toHaveBeenNthCalledWith(2, {
        where: { reference: 'RJ-AB1234' },
        data: { archived: false },
      });
    });
  });

  it('creates a customer and repair job in one transaction', async () => {
    jest.mocked(transaction.customer.findFirst).mockResolvedValue(null);
    jest.mocked(transaction.customer.create).mockResolvedValue({ id: BigInt(17) } as never);
    jest
      .mocked(transaction.repairJob.create)
      .mockResolvedValue({ reference: 'RJ-AB1234' } as never);

    await expect(
      createRepairJob({
        customerFirstName: 'Alex',
        customerLastName: 'Smith',
        customerEmail: 'Alex@Example.com',
        phoneNumber: '020 1234 5678',
        equipmentType: 'Laptop',
        issueDescription: 'Screen replacement',
        estimatedCost: 125.5,
        priority: RepairJobPriority.High,
      })
    ).resolves.toBe('RJ-AB1234');

    expect(transaction.customer.findFirst).toHaveBeenCalledWith({
      where: { email: { equals: 'alex@example.com', mode: 'insensitive' } },
      select: { id: true },
    });
    expect(transaction.customer.create).toHaveBeenCalledWith({
      data: {
        firstName: 'Alex',
        lastName: 'Smith',
        email: 'alex@example.com',
        phone: '020 1234 5678',
      },
      select: { id: true },
    });
    expect(transaction.repairJob.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          customerId: BigInt(17),
          equipment: 'Laptop',
          issue: 'Screen replacement',
          estimatedCostPence: 12550,
          priority: RepairJobPriority.High,
        }),
        select: { reference: true },
      })
    );
  });

  it('reuses existing customer for a matching email', async () => {
    jest.mocked(transaction.customer.findFirst).mockResolvedValue({ id: BigInt(24) } as never);
    jest
      .mocked(transaction.repairJob.create)
      .mockResolvedValue({ reference: 'RJ-CD5678' } as never);

    await createRepairJob({
      customerFirstName: 'Alex',
      customerLastName: 'Smith',
      customerEmail: 'alex@example.com',
      phoneNumber: '020 1234 5678',
      equipmentType: 'Laptop',
      issueDescription: 'Screen replacement',
      estimatedCost: 0,
      priority: RepairJobPriority.Medium,
    });

    expect(transaction.customer.create).not.toHaveBeenCalled();
    expect(transaction.repairJob.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ customerId: BigInt(24) }) })
    );
  });
});
