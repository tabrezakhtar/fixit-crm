import {
  IconBox,
  IconCalendarEvent,
  IconChartBar,
  IconCreditCard,
  IconDashboard,
  IconDeviceLaptop,
  IconFileInvoice,
  IconSettings,
  IconTool,
  IconUserCog,
  IconUsers,
} from '@tabler/icons-react';

export type JobStatus =
  | 'In Progress'
  | 'Awaiting Diagnosis'
  | 'Awaiting Parts'
  | 'Awaiting Approval'
  | 'Ready for Collection'
  | 'Overdue';

export type JobPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface NavItem {
  label: string;
  icon: typeof IconDashboard;
  href?: string;
}

export const primaryNavItems: NavItem[] = [
  { label: 'Dashboard', icon: IconDashboard, href: '/dashboard' },
  { label: 'Repair Jobs', icon: IconTool, href: '/dashboard/repair-jobs' },
  { label: 'Customers', icon: IconUsers, href: '/dashboard/customers' },
  { label: 'Equipment', icon: IconDeviceLaptop, href: '/dashboard/equipment' },
  { label: 'Appointments & Schedule', icon: IconCalendarEvent, href: '/dashboard/appointments' },
  { label: 'Quotes & Estimates', icon: IconFileInvoice, href: '/dashboard/quotes' },
  { label: 'Parts & Inventory', icon: IconBox, href: '/dashboard/inventory' },
  { label: 'Invoices & Payments', icon: IconCreditCard, href: '/dashboard/invoices' },
  { label: 'Technicians', icon: IconUserCog, href: '/dashboard/technicians' },
  { label: 'Reports', icon: IconChartBar, href: '/dashboard/reports' },
];

export const secondaryNavItems: NavItem[] = [{ label: 'Settings', icon: IconSettings }];

export interface SummaryCardData {
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down' | 'flat';
  color: string;
  icon: string;
}

export const dashboardStatusCards: Array<{
  label: string;
  status: JobStatus;
  color: string;
  icon: string;
}> = [
  { label: 'Jobs In Progress', status: 'In Progress', color: 'blue', icon: 'tool' },
  {
    label: 'Awaiting Diagnosis',
    status: 'Awaiting Diagnosis',
    color: 'indigo',
    icon: 'stethoscope',
  },
  { label: 'Awaiting Parts', status: 'Awaiting Parts', color: 'yellow', icon: 'box' },
  { label: 'Awaiting Approval', status: 'Awaiting Approval', color: 'grape', icon: 'approval' },
  { label: 'Ready for Collection', status: 'Ready for Collection', color: 'green', icon: 'check' },
  { label: 'Overdue Jobs', status: 'Overdue', color: 'red', icon: 'alert' },
];

export interface ChartDay {
  day: string;
  created: number;
  readyForCollection: number;
}

export interface RepairJob {
  reference: string;
  customer: string;
  equipment: string;
  issue: string;
  status: JobStatus;
  technician: string;
  dateReceived: string;
}

export interface RepairJobListItem extends RepairJob {
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerPhone: string;
  estimatedCost: number;
  priority: JobPriority;
  archived: boolean;
}

export type EquipmentCategory = 'Laptop' | 'Phone' | 'Other';

export interface EquipmentModel {
  name: string;
  category: EquipmentCategory;
  repairCount: number;
  latestRepair: {
    reference: string;
    customer: string;
    issue: string;
    status: JobStatus;
    dateReceived: string;
  };
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  repairJobs: number;
  lastVisit: string;
}

export type QuoteStatusLabel = 'Draft' | 'Sent' | 'Accepted' | 'Declined' | 'Expired';

export interface QuoteListItem {
  reference: string;
  customer: string;
  customerEmail: string;
  repairReference: string;
  equipment: string;
  status: QuoteStatusLabel;
  totalPence: number;
  issuedAt: string;
  validUntil: string;
}

export type InventoryStockStatus = 'In stock' | 'Low stock' | 'Out of stock';

export interface InventoryListItem {
  sku: string;
  name: string;
  category: string;
  supplier: string;
  quantityOnHand: number;
  reorderLevel: number;
  unitCostPence: number;
  location: string;
  stockStatus: InventoryStockStatus;
}

export type InvoiceStatusLabel = 'Draft' | 'Sent' | 'Partially paid' | 'Paid' | 'Overdue' | 'Void';

export interface InvoiceListItem {
  reference: string;
  customer: string;
  customerEmail: string;
  repairReference: string;
  status: InvoiceStatusLabel;
  totalPence: number;
  paidPence: number;
  outstandingPence: number;
  issuedAt: string;
  dueAt: string;
  paymentCount: number;
}

export interface PaymentListItem {
  invoiceReference: string;
  customer: string;
  amountPence: number;
  method: string;
  reference: string;
  paidAt: string;
}

export interface TechnicianListItem {
  id: string;
  name: string;
  isActive: boolean;
  repairJobs: number;
  openJobs: number;
  overdueJobs: number;
  appointments: number;
}

export type ReportId =
  | 'repair-status'
  | 'outstanding-invoices'
  | 'payment-history'
  | 'low-stock'
  | 'technician-workload';

export const reportOptions: Array<{ value: ReportId; label: string }> = [
  { value: 'repair-status', label: 'Repair jobs by status' },
  { value: 'outstanding-invoices', label: 'Outstanding invoices' },
  { value: 'payment-history', label: 'Payment history' },
  { value: 'low-stock', label: 'Low stock report' },
  { value: 'technician-workload', label: 'Technician workload' },
];

export interface ReportRow {
  id: string;
  subject: string;
  detail: string;
  metric: string;
  status: string;
}

export interface ReportData {
  id: ReportId;
  label: string;
  description: string;
  subjectHeading: string;
  detailHeading: string;
  metricHeading: string;
  statusHeading: string;
  rows: ReportRow[];
}

export interface AttentionItem {
  reference: string;
  customer: string;
  description: string;
  status: JobStatus;
  due: string;
}

export interface ScheduleItem {
  time: string;
  daysFromToday?: number;
  customer: string;
  repairType: string;
  technician: string;
  status: 'Confirmed' | 'Drop-off' | 'Collection';
}

export const todaySchedule: ScheduleItem[] = [
  {
    time: '09:00',
    daysFromToday: 0,
    customer: 'Sarah Mitchell',
    repairType: 'Laptop drop-off',
    technician: 'James Carter',
    status: 'Drop-off',
  },
  {
    time: '10:30',
    daysFromToday: 1,
    customer: 'Priya Anand',
    repairType: 'Phone collection',
    technician: 'James Carter',
    status: 'Collection',
  },
  {
    time: '11:15',
    daysFromToday: 2,
    customer: 'Noah Fischer',
    repairType: 'PC diagnostic review',
    technician: 'Liam Osei',
    status: 'Confirmed',
  },
  {
    time: '13:00',
    daysFromToday: 3,
    customer: 'Grace Lin',
    repairType: 'Quote approval meeting',
    technician: 'Dana Fields',
    status: 'Confirmed',
  },
  {
    time: '15:30',
    daysFromToday: 4,
    customer: 'Marcus Webb',
    repairType: 'Amplifier drop-off',
    technician: 'Dana Fields',
    status: 'Drop-off',
  },
];
