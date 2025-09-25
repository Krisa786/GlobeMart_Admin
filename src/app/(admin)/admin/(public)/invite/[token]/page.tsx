'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, AlertCircle, CheckCircle, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Alert } from '@/components/ui/Alert';
import { inviteAcceptanceSchema, type InviteAcceptanceFormData } from '@/lib/validations/auth';
import { authApi } from '@/lib/api/auth';

export default function InviteAcceptancePage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [inviteData, setInviteData] = useState<{ email?: string; name?: string } | null>(null);
  
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<InviteAcceptanceFormData>({
    resolver: zodResolver(inviteAcceptanceSchema),
  });

  const password = watch('password');

  // Validate token on component mount
  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        setTokenValid(false);
        return;
      }

      try {
        // This would be a new API endpoint to validate invite token
        const response = await authApi.validateInviteToken(token);
        if (response.success && response.data) {
          setTokenValid(true);
          setInviteData(response.data);
        } else {
          setTokenValid(false);
        }
      } catch (error) {
        console.error('Token validation error:', error);
        setTokenValid(false);
      }
    };

    validateToken();
  }, [token]);

  const onSubmit = async (data: InviteAcceptanceFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authApi.acceptInvite({
        token,
        password: data.password,
      });

      if (response.success) {
        setSuccess(true);
        // Navigate to login page with success parameter after a short delay
        setTimeout(() => {
          router.push('/admin/login?invited=1');
        }, 2000);
      } else {
        setError(response.message || 'Failed to accept invitation');
      }
    } catch (error) {
      console.error('Invite acceptance error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.';
      
      // Handle specific token-related errors
      if (errorMessage.includes('token') || errorMessage.includes('expired') || errorMessage.includes('invalid')) {
        setError('This invitation link is invalid or has expired. Please contact your administrator for a new invitation.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while validating token
  if (tokenValid === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background-alt)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)] mx-auto mb-4"></div>
          <p className="text-[var(--color-text-secondary)]">Validating invitation...</p>
        </div>
      </div>
    );
  }

  // Show error state for invalid token
  if (tokenValid === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background-alt)]">
        <div className="card-base p-8 text-center max-w-md">
          <div className="flex justify-center mb-4">
            <AlertCircle className="h-12 w-12 text-[var(--color-error)]" />
          </div>
          <h2 className="text-heading-3 text-[var(--color-text-primary)] mb-2">
            Invalid Invitation
          </h2>
          <p className="text-body-sm text-[var(--color-text-secondary)] mb-6">
            This invitation link is invalid or has expired. Please contact your administrator for a new invitation.
          </p>
          <Button
            onClick={() => router.push('/admin/login')}
            className="w-full"
          >
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

  // Show success state
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background-alt)]">
        <div className="card-base p-8 text-center max-w-md">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h2 className="text-heading-3 text-[var(--color-text-primary)] mb-2">
            Account Created Successfully
          </h2>
          <p className="text-body-sm text-[var(--color-text-secondary)] mb-6">
            Your admin account has been created successfully. You will be redirected to the login page shortly.
          </p>
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[var(--color-primary)]"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background-alt)]">
      <div className="card-base p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <UserPlus className="h-12 w-12 text-[var(--color-primary)]" />
          </div>
          <h1 className="text-heading-2 text-[var(--color-text-primary)] mb-2">
            Accept Invitation
          </h1>
          <p className="text-body-sm text-[var(--color-text-secondary)]">
            {inviteData?.email && (
              <>Set up your password for <strong>{inviteData.email}</strong></>
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <div>
                <span>{error}</span>
                {error.includes('invalid') || error.includes('expired') ? (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => router.push('/admin/login')}
                      className="text-sm underline hover:no-underline"
                    >
                      Back to Login
                    </button>
                  </div>
                ) : null}
              </div>
            </Alert>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="password" className="text-body-sm font-medium text-[var(--color-text-primary)]">
                Password
              </Label>
              <div className="relative mt-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-[var(--color-text-secondary)]" />
                </div>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-base pl-12 pr-12"
                  placeholder="Enter your password"
                  {...register('password')}
                  aria-invalid={errors.password ? 'true' : 'false'}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-[var(--color-text-secondary)]" />
                  ) : (
                    <Eye className="h-5 w-5 text-[var(--color-text-secondary)]" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="mt-1 text-sm text-[var(--color-error)]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-body-sm font-medium text-[var(--color-text-primary)]">
                Confirm Password
              </Label>
              <div className="relative mt-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-[var(--color-text-secondary)]" />
                </div>
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="input-base pl-12 pr-12"
                  placeholder="Confirm your password"
                  {...register('confirmPassword')}
                  aria-invalid={errors.confirmPassword ? 'true' : 'false'}
                  aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-[var(--color-text-secondary)]" />
                  ) : (
                    <Eye className="h-5 w-5 text-[var(--color-text-secondary)]" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="mt-1 text-sm text-[var(--color-error)]">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          {/* Password requirements */}
          <div className="bg-[var(--color-background-alt)] p-4 rounded-lg">
            <h4 className="text-sm font-medium text-[var(--color-text-primary)] mb-2">
              Password Requirements:
            </h4>
            <ul className="text-sm text-[var(--color-text-secondary)] space-y-1">
              <li className={`flex items-center ${password && password.length >= 8 ? 'text-green-600' : ''}`}>
                <span className="mr-2">•</span>
                At least 8 characters long
              </li>
              <li className={`flex items-center ${password && /[a-z]/.test(password) ? 'text-green-600' : ''}`}>
                <span className="mr-2">•</span>
                Contains at least one lowercase letter
              </li>
              <li className={`flex items-center ${password && /[A-Z]/.test(password) ? 'text-green-600' : ''}`}>
                <span className="mr-2">•</span>
                Contains at least one uppercase letter
              </li>
              <li className={`flex items-center ${password && /\d/.test(password) ? 'text-green-600' : ''}`}>
                <span className="mr-2">•</span>
                Contains at least one number
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <Button
              type="submit"
              className="w-full"
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? 'Creating Account...' : 'Accept Invitation'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => router.push('/admin/login')}
                className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
              >
                Back to Login
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
