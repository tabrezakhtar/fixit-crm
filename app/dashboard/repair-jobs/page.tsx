import { Suspense } from 'react';
import { Center, Loader } from '@mantine/core';
import { DashboardShell } from '../../../components/Dashboard/DashboardShell';
import { RepairJobsPage } from '../../../components/Dashboard/RepairJobsPage';
import { getRepairJobs } from '../../../lib/repair-jobs';

export default function RepairJobs() {
  return (
    <DashboardShell>
      <Suspense
        fallback={
          <Center mih="50vh">
            <Loader size="sm" aria-label="Loading repair jobs" />
          </Center>
        }
      >
        <RepairJobsData />
      </Suspense>
    </DashboardShell>
  );
}

async function RepairJobsData() {
  const jobs = await getRepairJobs();

  return <RepairJobsPage jobs={jobs} />;
}
