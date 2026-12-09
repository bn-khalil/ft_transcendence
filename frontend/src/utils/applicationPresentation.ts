import type { ApplicationsList } from '../Services/Types';

export function formatLabel(value?: string): string {
  if (!value) return 'N/A';
  return value.toLowerCase().split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export const applicationStages = [
  { value: 'INIT_REVIEW', label: 'New applications' },
  { value: 'IN_REVIEW', label: 'In review' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'HIRED', label: 'Hired' },
  { value: 'REJECTED', label: 'Rejected' },
] as const;

export function getStatusStyle(status: ApplicationsList['status']) {
  switch (status) {
    case 'IN_REVIEW':
      return 'text-amber-800 bg-amber-50';
    case 'SHORTLISTED':
      return 'text-[var(--hp-accent-ink)] bg-[var(--hp-accent-wash)]';
    case 'REJECTED':
      return 'text-red-800 bg-red-50';
    case 'HIRED':
      return 'text-green-800 bg-green-50';
    case 'INTERVIEW':
      return 'text-sky-800 bg-sky-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
}
