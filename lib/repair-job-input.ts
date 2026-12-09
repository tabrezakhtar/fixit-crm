import { RepairJobPriority } from '../generated/prisma/client';
import type { NewRepairJobInput } from './repair-jobs';

const priorities: Record<string, RepairJobPriority> = {
  low: RepairJobPriority.Low,
  medium: RepairJobPriority.Medium,
  high: RepairJobPriority.High,
  urgent: RepairJobPriority.Urgent,
};

export function parseRepairJobInput(value: unknown): NewRepairJobInput | string {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return 'Invalid repair job details.';
  }

  const body = value as Record<string, unknown>;
  const customerFirstName =
    typeof body.customerFirstName === 'string' ? body.customerFirstName.trim() : '';
  const customerLastName =
    typeof body.customerLastName === 'string' ? body.customerLastName.trim() : '';
  const customerEmail =
    typeof body.customerEmail === 'string' ? body.customerEmail.trim().toLowerCase() : '';
  const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : '';
  const equipmentType = typeof body.equipmentType === 'string' ? body.equipmentType.trim() : '';
  const issueDescription =
    typeof body.issueDescription === 'string' ? body.issueDescription.trim() : '';
  const estimatedCost = body.estimatedCost;

  if (!customerFirstName || customerFirstName.length > 100) {
    return 'Enter a valid customer first name.';
  }
  if (!customerLastName || customerLastName.length > 100) {
    return 'Enter a valid customer last name.';
  }
  if (customerEmail.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return 'Enter a valid customer email.';
  }
  if (!phoneNumber || phoneNumber.length > 30) {
    return 'Enter a valid phone number.';
  }
  if (!equipmentType || equipmentType.length > 255) {
    return 'Enter a valid equipment type.';
  }
  if (!issueDescription || issueDescription.length > 5000) {
    return 'Enter an issue description under 5,000 characters.';
  }
  if (
    typeof estimatedCost !== 'number' ||
    !Number.isFinite(estimatedCost) ||
    estimatedCost < 0 ||
    Math.round(estimatedCost * 100) !== estimatedCost * 100 ||
    Math.round(estimatedCost * 100) > 2_147_483_647
  ) {
    return 'Enter a valid estimated cost with up to two decimal places.';
  }
  if (typeof body.priority !== 'string' || !Object.hasOwn(priorities, body.priority)) {
    return 'Select a valid priority.';
  }

  return {
    customerFirstName,
    customerLastName,
    customerEmail,
    phoneNumber,
    equipmentType,
    issueDescription,
    estimatedCost,
    priority: priorities[body.priority],
  };
}
