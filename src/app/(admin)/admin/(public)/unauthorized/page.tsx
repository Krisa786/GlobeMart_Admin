/**
 * Unauthorized Access Page
 * Shown when non-admin users try to access admin routes
 */

'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

export default function UnauthorizedPage() {
  const router = useRouter();

  const handleGoBack = () => {
    router.back();
  };

  const handleGoHome = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background-alt)] p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <div className="mx-auto h-16 w-16 bg-[var(--color-error)]/10 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="h-8 w-8 text-[var(--color-error)]" />
          </div>
          
          <h1 className="text-heading-2 mb-4">Access Denied</h1>
          
          <p className="text-body text-[var(--color-text-secondary)] mb-6">
            You don&apos;t have permission to access the admin panel. 
            Please contact your administrator if you believe this is an error.
          </p>

          <div className="space-y-3">
            <Button
              onClick={handleGoBack}
              variant="primary"
              className="w-full"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
            
            <Button
              onClick={handleGoHome}
              variant="secondary"
              className="w-full"
            >
              Go to Homepage
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Need help? Contact{' '}
              <a
                href="mailto:support@globemart.com"
                className="font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)]/80 transition-colors"
              >
                support@globemart.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
