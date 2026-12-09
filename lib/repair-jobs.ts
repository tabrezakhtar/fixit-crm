import { cacheLife } from 'next/cache';
import { randomUUID } from 'node:crypto';
import 'server-only';
import type { JobPriority, JobStatus, RepairJobListItem } from '../components/Dashboard/data';
import { RepairJobPriority, RepairJobStatus } from '../generated/prisma/client';
import { prisma } from './prisma';

const jobStatusLabels: Record<RepairJobStatus, JobStatus> = {
  [RepairJobStatus.InProgress]: 'In Progress',
  [RepairJobStatus.AwaitingDiagnosis]: 'Awaiting Diagnosis',
  [RepairJobStatus.AwaitingParts]: 'Awaiting Parts',
  [RepairJobStatus.AwaitingApproval]: 'Awaiting Approval',
  [RepairJobStatus.ReadyForCollection]: 'Ready for Collection',
  [RepairJobStatus.Overdue]: 'Overdue',
};

const jobPriorityLabels: Record<RepairJobPriority, JobPriority> = {
  [RepairJobPriority.Low]: 'low',
  [RepairJobPriority.Medium]: 'medium',
  [RepairJobPriority.High]: 'high',
  [RepairJobPriority.Urgent]: 'urgent',
};

export interface NewRepairJobInput {
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  phoneNumber: string;
  equipmentType: string;
  issueDescription: string;
  estimatedCost: number;
  priority: RepairJobPriority;
}

export async function createRepairJob(input: NewRepairJobInput): Promise<string> {
  return prisma.$transaction(async (transaction) => {
    const email = input.customerEmail.trim().toLowerCase();
    const existingCustomer = await transaction.customer.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id: true },
    });

    let customerId = existingCustomer?.id;
    if (customerId === undefined) {
      const customer = await transaction.customer.create({
        data: {
          firstName: input.customerFirstName.trim(),
          lastName: input.customerLastName.trim(),
          email,
          phone: input.phoneNumber.trim(),
        },
        select: { id: true },
      });
      customerId = customer.id;
    }

    const now = new Date();
    const job = await transaction.repairJob.create({
      data: {
        reference: `RJ-${randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()}`,
        customerId,
        equipment: input.equipmentType.trim(),
        issue: input.issueDescription.trim(),
        priority: input.priority,
        estimatedCostPence: Math.round(input.estimatedCost * 100),
        dateReceived: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())),
      },
      select: { reference: true },
    });

    return job.reference;
  });
}

export async function updateRepairJob(
  reference: string,
  input: NewRepairJobInput
): Promise<string | null> {
  return prisma.$transaction(async (transaction) => {
    const job = await transaction.repairJob.findUnique({
      where: { reference },
      select: { customerId: true },
    });
    if (!job) {
      return null;
    }

    await transaction.customer.update({
      where: { id: job.customerId },
      data: {
        firstName: input.customerFirstName.trim(),
        lastName: input.customerLastName.trim(),
        email: input.customerEmail.trim().toLowerCase(),
        phone: input.phoneNumber.trim(),
        updatedAt: new Date(),
      },
    });

    await transaction.repairJob.update({
      where: { reference },
      data: {
        equipment: input.equipmentType.trim(),
        issue: input.issueDescription.trim(),
        priority: input.priority,
        estimatedCostPence: Math.round(input.estimatedCost * 100),
      },
    });

    return reference;
  });
}

export async function setRepairJobArchived(reference: string, archived: boolean): Promise<boolean> {
  const result = await prisma.repairJob.updateMany({
    where: { reference },
    data: { archived },
  });
  return result.count > 0;
}

export async function getRepairJobs(): Promise<RepairJobListItem[]> {
  const jobs = await prisma.repairJob.findMany({
    orderBy: [{ dateReceived: 'desc' }, { id: 'desc' }],
    include: {
      customer: { select: { firstName: true, lastName: true, email: true, phone: true } },
      technician: { select: { firstName: true, lastName: true } },
    },
  });

  return jobs.map((job) => ({
    reference: job.reference,
    customer: `${job.customer.firstName} ${job.customer.lastName}`,
    customerFirstName: job.customer.firstName,
    customerLastName: job.customer.lastName,
    customerEmail: job.customer.email,
    customerPhone: job.customer.phone ?? '',
    equipment: job.equipment,
    issue: job.issue,
    status: jobStatusLabels[job.status],
    estimatedCost: job.estimatedCostPence / 100,
    priority: jobPriorityLabels[job.priority],
    archived: job.archived,
    technician: job.technician
      ? `${job.technician.firstName} ${job.technician.lastName}`
      : 'Unassigned',
    dateReceived: new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(job.dateReceived),
  }));
}
