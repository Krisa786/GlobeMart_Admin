'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Card, CardContent } from '@/components/ui/Card';
import { Eye, EyeOff, Mail, Lock, CheckCircle } from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';
import { loginSchema, type LoginFormData } from '@/lib/validations/auth';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading, error, clearError } = useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setError: setFormError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  });

  // Handle success messages from URL parameters
  useEffect(() => {
    const invited = searchParams.get('invited');
    const reset = searchParams.get('reset');

    if (invited === '1') {
      setSuccessMessage('Your admin account has been created successfully. You can now sign in.');
    } else if (reset === 'success') {
      setSuccessMessage('Your password has been reset successfully. You can now sign in with your new password.');
    }

    // Clear success message after 5 seconds
    if (invited === '1' || reset === 'success') {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        // Clean up URL parameters
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('invited');
        newUrl.searchParams.delete('reset');
        window.history.replaceState({}, '', newUrl.toString());
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    clearError();

    try {
      const response = await login(data.email, data.password);

      if (response.success) {
        if (response.data?.require_2fa) {
          // Redirect to 2FA page with email for verification
          const nextUrl = searchParams.get('next') || '/admin/dashboard';
          router.push(`/admin/2fa?email=${encodeURIComponent(data.email)}&next=${encodeURIComponent(nextUrl)}`);
        } else if (response.data?.user) {
          // Login successful, redirect to intended page or dashboard
          const nextUrl = searchParams.get('next') || '/admin/dashboard';
          router.push(nextUrl);
        }
      } else {
        // Handle specific error cases
        if (response.message.includes('email')) {
          setFormError('email', { message: response.message });
        } else if (response.message.includes('password')) {
          setFormError('password', { message: response.message });
        } else {
          setFormError('root', { message: response.message });
        }
      }
    } catch (error) {
      setFormError('root', { 
        message: error instanceof Error ? error.message : 'Login failed. Please try again.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-8">
        <div className="text-center mb-6">
          <h1 className="text-heading-2 mb-2">Admin Login</h1>
          <p className="text-body-sm text-[var(--color-text-secondary)]">
            Sign in to access the GlobeMart Admin Panel
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {successMessage && (
            <Alert variant="success" title="Success">
              <CheckCircle className="h-4 w-4" />
              {successMessage}
            </Alert>
          )}

          {(error || errors.root) && (
            <Alert variant="error" title="Login Failed">
              {error || errors.root?.message}
            </Alert>
          )}

          <div className="space-y-4">
            <div>
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@globemart.com"
                leftIcon={<Mail className="h-5 w-5" />}
                autoComplete="email"
                autoFocus
                {...register('email')}
                error={errors.email?.message}
              />
            </div>

            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                leftIcon={<Lock className="h-5 w-5" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="focus:outline-none"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                }
                autoComplete="current-password"
                {...register('password')}
                error={errors.password?.message}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                className="h-4 w-4 text-[var(--color-primary)] focus:ring-[var(--color-primary)] border-gray-300 rounded"
                {...register('rememberMe')}
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-[var(--color-text-secondary)]">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <a
                href="/admin/forgot-password"
                className="font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)]/80 transition-colors"
              >
                Forgot your password?
              </a>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={isSubmitting || isLoading}
            disabled={!isValid || isSubmitting || isLoading}
          >
            {isSubmitting || isLoading ? 'Signing in...' : 'Sign in'}
          </Button>

          <div className="text-center">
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
        </form>
      </CardContent>
    </Card>
  );
}
