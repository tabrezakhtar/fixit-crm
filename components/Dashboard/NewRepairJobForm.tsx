'use client';

import { useState } from 'react';
import { IconCircleCheck } from '@tabler/icons-react';
import {
  Alert,
  Button,
  Divider,
  Group,
  Modal,
  NumberInput,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { useForm, isNotEmpty, isEmail } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import type { JobPriority, RepairJobListItem } from './data';

interface NewRepairJobFormProps {
  onClose: () => void;
  job?: RepairJobListItem;
  onUpdated?: (job: RepairJobListItem) => void;
}

interface RepairJobFormValues {
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  phoneNumber: string;
  equipmentType: string;
  issueDescription: string;
  estimatedCost: number;
  priority: JobPriority | '';
}

function isJobPriority(value: string): value is JobPriority {
  return value === 'low' || value === 'medium' || value === 'high' || value === 'urgent';
}

function showSavedNotification(title: string, message: string) {
  notifications.show({
    title,
    message,
    color: 'green',
    icon: <IconCircleCheck size={18} />,
  });
}

export function NewRepairJobForm({ onClose, job, onUpdated }: NewRepairJobFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [archiveSaving, setArchiveSaving] = useState(false);
  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);
  const form = useForm<RepairJobFormValues>({
    initialValues: {
      customerFirstName: job?.customerFirstName ?? '',
      customerLastName: job?.customerLastName ?? '',
      customerEmail: job?.customerEmail ?? '',
      phoneNumber: job?.customerPhone ?? '',
      equipmentType: job?.equipment ?? '',
      issueDescription: job?.issue ?? '',
      estimatedCost: job?.estimatedCost ?? 0,
      priority: job?.priority ?? '',
    },
    validate: {
      customerFirstName: isNotEmpty('First name is required'),
      customerLastName: isNotEmpty('Last name is required'),
      customerEmail: (value) => {
        const email = value.trim();
        return !email ? 'Customer email is required' : isEmail('Invalid email address')(email);
      },
      phoneNumber: isNotEmpty('Phone number is required'),
      equipmentType: isNotEmpty('Equipment type is required'),
      issueDescription: isNotEmpty('Issue description is required'),
      priority: (value) => (isJobPriority(value) ? null : 'Priority is required'),
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    setSubmitError(null);
    if (!isJobPriority(values.priority)) {
      setSubmitError('Priority is required.');
      return;
    }

    try {
      const response = await fetch(
        job ? `/api/repair-jobs/${encodeURIComponent(job.reference)}` : '/api/repair-jobs',
        {
          method: job ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...values, priority: values.priority }),
        }
      );
      const result = (await response.json()) as { reference?: string; error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? `Unable to ${job ? 'update' : 'save'} repair job.`);
      }
      if (!result.reference) {
        throw new Error('Repair job was saved, but confirmation could not be loaded.');
      }

      if (job) {
        onUpdated?.({
          ...job,
          customer: `${values.customerFirstName.trim()} ${values.customerLastName.trim()}`,
          customerFirstName: values.customerFirstName.trim(),
          customerLastName: values.customerLastName.trim(),
          customerEmail: values.customerEmail.trim(),
          customerPhone: values.phoneNumber.trim(),
          equipment: values.equipmentType.trim(),
          issue: values.issueDescription.trim(),
          estimatedCost: values.estimatedCost,
          priority: values.priority,
        });
        showSavedNotification('Repair job updated', `Repair job ${result.reference} was updated.`);
      } else {
        showSavedNotification('Repair job saved', `Repair job ${result.reference} was saved.`);
        form.reset();
        onClose();
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : `Unable to ${job ? 'update' : 'save'} repair job.`
      );
    }
  });

  async function handleArchiveToggle() {
    if (!job) {
      return;
    }

    const archived = !job.archived;
    setSubmitError(null);
    setArchiveSaving(true);
    try {
      const response = await fetch(`/api/repair-jobs/${encodeURIComponent(job.reference)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived }),
      });
      const result = (await response.json()) as { archived?: boolean; error?: string };
      if (!response.ok || result.archived !== archived) {
        throw new Error(result.error ?? 'Unable to update repair job archive status.');
      }

      onUpdated?.({ ...job, archived });
      showSavedNotification(
        archived ? 'Repair job archived' : 'Repair job unarchived',
        `Repair job ${job.reference} was ${archived ? 'archived' : 'unarchived'}.`
      );
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to update repair job archive status.'
      );
    } finally {
      setArchiveSaving(false);
      setConfirmArchiveOpen(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          {submitError && (
            <Alert color="red" title="Repair job not saved">
              {submitError}
            </Alert>
          )}

          <Group grow align="flex-start">
            <TextInput
              label="First Name"
              placeholder="Enter first name"
              {...form.getInputProps('customerFirstName')}
            />
            <TextInput
              label="Last Name"
              placeholder="Enter last name"
              {...form.getInputProps('customerLastName')}
            />
          </Group>

          <TextInput
            label="Email"
            placeholder="Enter customer email"
            type="email"
            {...form.getInputProps('customerEmail')}
          />

          <TextInput
            label="Phone Number"
            placeholder="Enter phone number"
            {...form.getInputProps('phoneNumber')}
          />

          <Select
            label="Equipment Type"
            placeholder="Select equipment type"
            data={[
              { value: 'hvac', label: 'HVAC' },
              { value: 'plumbing', label: 'Plumbing' },
              { value: 'electrical', label: 'Electrical' },
              { value: 'appliance', label: 'Appliance' },
              { value: 'other', label: 'Other' },
            ]}
            searchable
            {...form.getInputProps('equipmentType')}
          />

          <Textarea
            label="Issue Description"
            placeholder="Describe the issue"
            minRows={3}
            {...form.getInputProps('issueDescription')}
          />

          <NumberInput
            label="Estimated Cost"
            placeholder="Enter estimated cost"
            min={0}
            step={0.01}
            decimalScale={2}
            {...form.getInputProps('estimatedCost')}
          />

          <Select
            label="Priority"
            placeholder="Select priority"
            data={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'urgent', label: 'Urgent' },
            ]}
            {...form.getInputProps('priority')}
          />

          <Divider mt="sm" />

          <Group justify={job ? 'space-between' : 'flex-end'} wrap="wrap-reverse">
            {job && (
              <Button
                type="button"
                variant="outline"
                color="red"
                loading={archiveSaving}
                disabled={form.submitting}
                onClick={() => (job.archived ? handleArchiveToggle() : setConfirmArchiveOpen(true))}
              >
                {job.archived ? 'Unarchive' : 'Archive'}
              </Button>
            )}
            <Group gap="sm">
              <Button type="button" variant="default" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" loading={form.submitting} disabled={archiveSaving}>
                {job ? 'Edit Repair Job' : 'Create Repair Job'}
              </Button>
            </Group>
          </Group>
        </Stack>
      </form>

      <Modal
        opened={confirmArchiveOpen}
        onClose={() => setConfirmArchiveOpen(false)}
        title="Archive repair job?"
        centered
      >
        <Text size="sm">
          Repair job {job?.reference} will be flagged as archived. You can unarchive it later.
        </Text>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={() => setConfirmArchiveOpen(false)}>
            Keep active
          </Button>
          <Button color="red" loading={archiveSaving} onClick={handleArchiveToggle}>
            Archive job
          </Button>
        </Group>
      </Modal>
    </>
  );
}
