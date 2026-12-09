import userEvent from '@testing-library/user-event';
import { render, screen } from '../../test-utils';
import type { RepairJobListItem } from './data';
import { RepairJobsPage } from './RepairJobsPage';

const jobs: RepairJobListItem[] = [
  {
    reference: 'JOB-3001',
    customer: 'Alex Smith',
    customerFirstName: 'Alex',
    customerLastName: 'Smith',
    customerEmail: 'alex@example.com',
    customerPhone: '020 1234 5678',
    equipment: 'ThinkPad X1',
    issue: 'Damaged screen',
    status: 'Awaiting Parts',
    estimatedCost: 100,
    priority: 'medium',
    archived: false,
    technician: 'Jordan Lee',
    dateReceived: '20 Oct 2026',
  },
  {
    reference: 'JOB-3002',
    customer: 'Sam Jones',
    customerFirstName: 'Sam',
    customerLastName: 'Jones',
    customerEmail: 'sam@example.com',
    customerPhone: '020 2345 6789',
    equipment: 'Pixel 9',
    issue: 'Battery replacement',
    status: 'In Progress',
    estimatedCost: 75.5,
    priority: 'high',
    archived: true,
    technician: 'Taylor Reed',
    dateReceived: '21 Oct 2026',
  },
];

describe('RepairJobsPage', () => {
  it('filters jobs by search text', async () => {
    const user = userEvent.setup();
    render(<RepairJobsPage jobs={jobs} />);

    await user.type(screen.getByRole('textbox', { name: 'Search repair jobs' }), 'pixel');

    expect(screen.getByText('JOB-3002')).toBeInTheDocument();
    expect(screen.queryByText('JOB-3001')).not.toBeInTheDocument();
  });

  it('shows an empty state when no jobs match the search', async () => {
    const user = userEvent.setup();
    render(<RepairJobsPage jobs={jobs} />);

    await user.type(screen.getByRole('textbox', { name: 'Search repair jobs' }), 'unknown');

    expect(screen.getByText('No repair jobs match your filters.')).toBeInTheDocument();
  });

  it('opens the selected job in an editable drawer', async () => {
    const user = userEvent.setup();
    render(<RepairJobsPage jobs={jobs} />);

    await user.click(screen.getByRole('button', { name: 'Edit repair job JOB-3001' }));

    expect(screen.getByRole('heading', { name: 'Edit Repair Job JOB-3001' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'First Name' })).toHaveValue('Alex');
    expect(screen.getByRole('textbox', { name: 'Last Name' })).toHaveValue('Smith');
    expect(screen.getByRole('button', { name: 'Edit Repair Job' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Archive' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Archived' })).not.toBeInTheDocument();
  });

  it('marks archived jobs in the table and offers unarchive in the drawer', async () => {
    const user = userEvent.setup();
    render(<RepairJobsPage jobs={jobs} />);

    expect(screen.getByText('Archived')).toBeInTheDocument();
    expect(screen.getByLabelText('Archived job')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Edit repair job JOB-3002' }));
    expect(screen.getByRole('button', { name: 'Unarchive' })).toBeInTheDocument();
  });

  it('asks for confirmation before archiving', async () => {
    const user = userEvent.setup();
    const fetchMock = jest.fn();
    global.fetch = fetchMock;
    render(<RepairJobsPage jobs={jobs} />);

    await user.click(screen.getByRole('button', { name: 'Edit repair job JOB-3001' }));
    await user.click(screen.getByRole('button', { name: 'Archive' }));

    expect(screen.getByText('Archive repair job?')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
