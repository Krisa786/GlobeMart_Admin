'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { useSession } from '@/contexts/SessionContext';

export default function NotFound() {
  const { isAuthenticated, isLoading } = useSession();

  return (
    <div className="min-h-screen bg-[var(--color-background-alt)] flex items-center justify-center">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-[var(--color-primary)] mb-4">404</h1>
          <h2 className="text-heading-2 text-[var(--color-text-primary)] mb-4">
            Page Not Found
          </h2>
          <p className="text-body text-[var(--color-text-secondary)] mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="space-y-4">
          {(!isLoading && isAuthenticated) ? (
            <Button asChild>
              <Link href="/admin/dashboard">
                Go to Dashboard
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/admin/login">
                Go to Login
              </Link>
            </Button>
          )}


        </div>
      </div>
    </div>
  );
}
