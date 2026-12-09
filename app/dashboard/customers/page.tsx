import { Suspense } from 'react';
import { Center, Loader } from '@mantine/core';
import { CustomersPage } from '../../../components/Dashboard/CustomersPage';
import { DashboardShell } from '../../../components/Dashboard/DashboardShell';
import { getCustomers } from '../../../lib/customers';

export default function Customers() {
  return (
    <DashboardShell>
      <Suspense
        fallback={
          <Center mih="50vh">
            <Loader size="sm" aria-label="Loading customers" />
          </Center>
        }
      >
        <CustomersData />
      </Suspense>
    </DashboardShell>
  );
}

async function CustomersData() {
  const rows = await getCustomers();
  const customers = rows.map((customer) => ({ ...customer, id: customer.id.toString() }));

  return <CustomersPage customers={customers} />;
}
