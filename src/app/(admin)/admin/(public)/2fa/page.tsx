'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { OTPInput } from '@/components/ui/OTPInput';
import { Alert } from '@/components/ui/Alert';
import { Card, CardContent } from '@/components/ui/Card';
import { Shield, ArrowLeft, Key } from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';
import { backupCodeSchema, type BackupCodeFormData } from '@/lib/validations/auth';

type VerificationMode = 'totp' | 'backup';

export default function TwoFAPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading, error, clearError, user, isAuthenticated } = useSession();
  
  const [mode, setMode] = useState<VerificationMode>('totp');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otp, setOtp] = useState('');
  const [localError, setLocalError] = useState('');
  
  const email = searchParams.get('email') || user?.email || '';
  const nextUrl = searchParams.get('next') || '/admin/dashboard';

  // Backup code form
  const backupForm = useForm<BackupCodeFormData>({
    resolver: zodResolver(backupCodeSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    // Allow access if user is authenticated (even without email param)
    // or if email parameter is provided
    if (!email && !isAuthenticated) {
      router.push('/admin/login');
    }
  }, [email, isAuthenticated, router]);

  const handleOTPComplete = async (value: string) => {
    if (value.length === 6) {
      await submitTOTP(value);
    }
  };

  const handleOTPChange = (value: string) => {
    setOtp(value);
    setLocalError('');
    clearError();
  };

  const submitTOTP = async (code: string) => {
    setIsSubmitting(true);
    setLocalError('');
    clearError();

    try {
      const response = await login(email, '', code);

      if (response.success && response.data?.user) {
        router.push(nextUrl);
      } else {
        setLocalError(response.message || 'Invalid verification code. Please try again.');
      }
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : 'Verification failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitBackupCode = async (data: BackupCodeFormData) => {
    setIsSubmitting(true);
    setLocalError('');
    clearError();

    try {
      const response = await login(email, '', data.backupCode);

      if (response.success && response.data?.user) {
        router.push(nextUrl);
      } else {
        setLocalError(response.message || 'Invalid backup code. Please try again.');
      }
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : 'Verification failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = () => {
    // In a real implementation, this would trigger a new OTP
    alert('New verification code sent to your authenticator app');
  };

  const handleBackToLogin = () => {
    router.push('/admin/login');
  };

  const switchToBackup = () => {
    setMode('backup');
    setLocalError('');
    clearError();
  };

  const switchToTOTP = () => {
    setMode('totp');
    setLocalError('');
    clearError();
  };

  return (
    <Card>
      <CardContent className="p-8">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 bg-[var(--color-primary)] rounded-lg flex items-center justify-center mb-4">
            {mode === 'totp' ? (
              <Shield className="h-6 w-6 text-white" />
            ) : (
              <Key className="h-6 w-6 text-white" />
            )}
          </div>
          <h2 className="text-heading-2 mb-2">
            {mode === 'totp' ? 'Two-Factor Authentication' : 'Backup Code Verification'}
          </h2>
          <p className="text-body-sm text-[var(--color-text-secondary)]">
            {mode === 'totp' 
              ? 'Enter the 6-digit code from your authenticator app'
              : 'Enter one of your backup codes to verify your identity'
            }
          </p>
        </div>

        <div className="space-y-6">
          {(error || localError) && (
            <Alert variant="error" title="Verification Failed">
              {error || localError}
            </Alert>
          )}

          {mode === 'totp' ? (
            <div className="space-y-4">
              <OTPInput
                length={6}
                onChange={handleOTPChange}
                onComplete={handleOTPComplete}
                label="Verification Code"
                error={localError}
                autoFocus
                disabled={isSubmitting || isLoading}
              />

              <Button
                onClick={() => handleOTPComplete(otp)}
                className="w-full"
                loading={isSubmitting || isLoading}
                disabled={otp.length !== 6 || isSubmitting || isLoading}
              >
                {isSubmitting || isLoading ? 'Verifying...' : 'Verify Code'}
              </Button>
            </div>
          ) : (
            <form onSubmit={backupForm.handleSubmit(submitBackupCode)} className="space-y-4">
              <Input
                label="Backup Code"
                type="text"
                placeholder="Enter your backup code"
                leftIcon={<Key className="h-5 w-5" />}
                autoComplete="off"
                autoFocus
                {...backupForm.register('backupCode')}
                error={backupForm.formState.errors.backupCode?.message}
                disabled={isSubmitting || isLoading}
              />

              <Button
                type="submit"
                className="w-full"
                loading={isSubmitting || isLoading}
                disabled={!backupForm.formState.isValid || isSubmitting || isLoading}
              >
                {isSubmitting || isLoading ? 'Verifying...' : 'Verify Backup Code'}
              </Button>
            </form>
          )}

          <div className="text-center space-y-2">
            {mode === 'totp' && (
              <button
                type="button"
                onClick={handleResendCode}
                className="text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)]/80 transition-colors"
                disabled={isSubmitting || isLoading}
              >
                Resend Code
              </button>
            )}
            
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={handleBackToLogin}
                className="inline-flex items-center text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                disabled={isSubmitting || isLoading}
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Login
              </button>
            </div>
          </div>

          <div className="bg-[var(--color-background-alt)] rounded-lg p-4">
            <h3 className="text-sm font-medium text-[var(--color-text-primary)] mb-2">
              {mode === 'totp' 
                ? "Don't have access to your authenticator app?"
                : "Need to use your authenticator app instead?"
              }
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] mb-3">
              {mode === 'totp'
                ? 'You can use one of your backup codes or contact support for assistance.'
                : 'Switch back to using your authenticator app for verification.'
              }
            </p>
            <Button 
              variant="secondary" 
              size="sm" 
              className="w-full"
              onClick={mode === 'totp' ? switchToBackup : switchToTOTP}
              disabled={isSubmitting || isLoading}
            >
              {mode === 'totp' ? 'Use Backup Code' : 'Use Authenticator App'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
