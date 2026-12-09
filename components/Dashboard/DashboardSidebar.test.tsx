import { render, screen } from '../../test-utils';
import { DashboardSidebar } from './DashboardSidebar';

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard/customers',
}));
jest.mock('../../app/actions/auth', () => ({ logout: jest.fn() }));

describe('DashboardSidebar', () => {
  it('renders dashboard navigation links', () => {
    render(<DashboardSidebar />);

    expect(screen.getByRole('link', { name: 'Customers' })).toHaveAttribute(
      'href',
      '/dashboard/customers'
    );
    expect(screen.getByRole('link', { name: 'Repair Jobs' })).toHaveAttribute(
      'href',
      '/dashboard/repair-jobs'
    );
    expect(screen.getByRole('link', { name: 'Parts & Inventory' })).toHaveAttribute(
      'href',
      '/dashboard/inventory'
    );
    expect(screen.getByRole('link', { name: 'Invoices & Payments' })).toHaveAttribute(
      'href',
      '/dashboard/invoices'
    );
    expect(screen.getByRole('link', { name: 'Technicians' })).toHaveAttribute(
      'href',
      '/dashboard/technicians'
    );
    expect(screen.getByRole('link', { name: 'Reports' })).toHaveAttribute(
      'href',
      '/dashboard/reports'
    );
  });

  it('shows only icons with accessible names when collapsed', () => {
    render(<DashboardSidebar collapsed />);

    expect(screen.getByRole('link', { name: 'Customers' })).toHaveAttribute(
      'href',
      '/dashboard/customers'
    );
    expect(screen.queryByText('Customers')).not.toBeInTheDocument();
    expect(screen.queryByText('Repair Jobs')).not.toBeInTheDocument();
  });
});
