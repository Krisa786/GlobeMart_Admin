import { ReactNode } from 'react';

interface PublicLayoutProps {
  children: ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-[var(--color-background-alt)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-[var(--color-primary)] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">GM</span>
          </div>
          <h2 className="mt-6 text-heading-2 text-center">
            GlobeMart Admin
          </h2>
          <p className="mt-2 text-body-sm text-center text-[var(--color-text-secondary)]">
            Sign in to your admin account
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
