'use client';

import { useState } from 'react';
import { IconFlag, IconSearch } from '@tabler/icons-react';
import {
  Card,
  Drawer,
  Group,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { dashboardStatusCards, type JobStatus, type RepairJobListItem } from './data';
import { NewRepairJobForm } from './NewRepairJobForm';
import { StatusBadge } from './StatusBadge';
import classes from './DataTable.module.css';

const statuses: JobStatus[] = [
  'In Progress',
  'Awaiting Diagnosis',
  'Awaiting Parts',
  'Awaiting Approval',
  'Ready for Collection',
  'Overdue',
];

export function RepairJobsPage({ jobs }: { jobs: RepairJobListItem[] }) {
  const [jobRows, setJobRows] = useState(jobs);
  const [selectedJob, setSelectedJob] = useState<RepairJobListItem | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredJobs = jobRows.filter((job) => {
    const matchesQuery = Object.values(job).some((value) =>
      String(value).toLowerCase().includes(normalizedQuery)
    );
    return matchesQuery && (!statusFilter || job.status === statusFilter);
  });

  function updateJob(updatedJob: RepairJobListItem) {
    setJobRows((currentJobs) =>
      currentJobs.map((job) => (job.reference === updatedJob.reference ? updatedJob : job))
    );
    setSelectedJob(updatedJob);
  }

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end">
        <div>
          <Text size="xl" fw={700}>
            Repair Jobs
          </Text>
          <Text size="sm" c="dimmed">
            Track repairs, assignments, and job status
          </Text>
        </div>
        <Text size="sm" c="dimmed">
          {jobRows.length} total jobs
        </Text>
      </Group>

      <SimpleGrid cols={{ base: 2, sm: 3, lg: 6 }}>
        {dashboardStatusCards.map(({ label, status, color }) => {
          const count = jobRows.filter((job) => job.status === status).length;
          return (
            <Card key={status} withBorder radius="sm" padding="md">
              <Text size="xs" c="dimmed" lineClamp={1}>
                {label}
              </Text>
              <Text size="xl" fw={700} c={`${color}.7`}>
                {count}
              </Text>
            </Card>
          );
        })}
      </SimpleGrid>

      <Card withBorder radius="md" padding="lg">
        <Group justify="space-between" mb="md">
          <div>
            <Text fw={600}>All repair jobs</Text>
            <Text size="xs" c="dimmed">
              Showing {filteredJobs.length} of {jobRows.length}
            </Text>
          </div>
          <Group w={{ base: '100%', sm: 'auto' }} grow>
            <TextInput
              aria-label="Search repair jobs"
              placeholder="Search jobs..."
              leftSection={<IconSearch size={16} />}
              size="xs"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              w={{ base: '100%', sm: 230 }}
            />
            <Select
              aria-label="Filter by status"
              placeholder="All statuses"
              data={statuses}
              clearable
              size="xs"
              value={statusFilter}
              onChange={setStatusFilter}
              w={{ base: '100%', sm: 190 }}
            />
          </Group>
        </Group>

        <div className={classes.scrollContainer}>
          <Table
            className={`${classes.repairTable} ${classes.repairJobsTable}`}
            horizontalSpacing="md"
            verticalSpacing="sm"
            highlightOnHover
          >
            <thead>
              <tr>
                <th className={classes.headerCell}>Reference</th>
                <th className={classes.headerCell}>Customer</th>
                <th className={classes.headerCell}>Equipment</th>
                <th className={classes.headerCell}>Issue</th>
                <th className={classes.headerCell}>Status</th>
                <th className={classes.headerCell}>Technician</th>
                <th className={classes.headerCell}>Received</th>
                <th className={classes.headerCell}>Archived</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <tr
                    key={job.reference}
                    className={job.archived ? classes.archivedRow : undefined}
                    role="button"
                    tabIndex={0}
                    aria-label={`Edit repair job ${job.reference}`}
                    onClick={() => setSelectedJob(job)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedJob(job);
                      }
                    }}
                  >
                    <td className={classes.cell}>{job.reference}</td>
                    <td className={classes.cell}>
                      <Text size="sm" fw={600}>
                        {job.customer}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {job.customerEmail}
                      </Text>
                    </td>
                    <td className={classes.cell}>{job.equipment}</td>
                    <td className={classes.cell}>
                      <Tooltip label={job.issue} multiline w={320} openDelay={300}>
                        <Text size="sm" lineClamp={2} maw={200} aria-label={job.issue}>
                          {job.issue}
                        </Text>
                      </Tooltip>
                    </td>
                    <td className={classes.cell}>
                      <StatusBadge status={job.status} />
                    </td>
                    <td className={classes.cell}>{job.technician}</td>
                    <td className={classes.cell}>{job.dateReceived}</td>
                    <td className={classes.cell}>
                      {job.archived ? (
                        <IconFlag
                          size={16}
                          color="var(--mantine-color-red-6)"
                          aria-label="Archived job"
                        />
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8}>
                    <Text ta="center" c="dimmed" py="lg">
                      {jobRows.length === 0
                        ? 'No repair jobs found.'
                        : 'No repair jobs match your filters.'}
                    </Text>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Card>

      <Drawer
        opened={selectedJob !== null}
        onClose={() => setSelectedJob(null)}
        title={selectedJob ? `Edit Repair Job ${selectedJob.reference}` : 'Edit Repair Job'}
        position="right"
        size="md"
      >
        {selectedJob && (
          <NewRepairJobForm
            key={selectedJob.reference}
            job={selectedJob}
            onClose={() => setSelectedJob(null)}
            onUpdated={updateJob}
          />
        )}
      </Drawer>
    </Stack>
  );
}
