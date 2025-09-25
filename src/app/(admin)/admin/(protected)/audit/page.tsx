import { Metadata } from 'next';
import { AuditLogViewer } from '@/components/audit/AuditLogViewer';

export const metadata: Metadata = {
  title: 'Audit Logs | GlobeMart Admin',
  description: 'View system audit logs and admin actions',
};

export default function AuditLogsPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background-alt)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-heading-1 text-[var(--color-text-primary)]">
            Audit Logs
          </h1>
          <p className="text-body-sm text-[var(--color-text-secondary)] mt-2">
            Monitor system activities and admin actions for security and compliance
          </p>
        </div>
        
        <AuditLogViewer />
      </div>
    </div>
  );
}
