'use client';

import { Button, Group, Stack, TextInput, Textarea, Select, NumberInput } from '@mantine/core';
import { useForm, isNotEmpty, isEmail } from '@mantine/form';

interface NewRepairJobFormProps {
  onClose: () => void;
}

export function NewRepairJobForm({ onClose }: NewRepairJobFormProps) {
  const form = useForm({
    initialValues: {
      customerName: '',
      customerEmail: '',
      phoneNumber: '',
      equipmentType: '',
      issueDescription: '',
      estimatedCost: 0,
      priority: '',
    },
    validate: {
      customerName: isNotEmpty('Customer name is required'),
      customerEmail: isEmail('Invalid email address'),
      phoneNumber: isNotEmpty('Phone number is required'),
      equipmentType: isNotEmpty('Equipment type is required'),
      issueDescription: isNotEmpty('Issue description is required'),
      priority: isNotEmpty('Priority is required'),
    },
  });

  const handleSubmit = form.onSubmit((values) => {
    console.log('Form submitted:', values);
    // CRUD functionality to be implemented
  });

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <TextInput
          label="Customer Name"
          placeholder="Enter customer name"
          {...form.getInputProps('customerName')}
        />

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

        <Group justify="flex-end" mt="md">
          <Button variant="light" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create Repair Job</Button>
        </Group>
      </Stack>
    </form>
  );
}
