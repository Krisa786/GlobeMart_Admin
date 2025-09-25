'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Alert } from '@/components/ui/Alert';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations/auth';
import { authApi } from '@/lib/api/auth';

export default function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState<string>('');
  
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authApi.forgotPassword({
        email: data.email,
      });

      if (response.success) {
        setEmail(data.email);
        setSuccess(true);
      } else {
        setError(response.message || 'Failed to send reset email');
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      setError(
        error instanceof Error 
          ? error.message 
          : 'An unexpected error occurred. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Show success state
  if (success) {
    return (
      <div className="card-base p-8 text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="h-12 w-12 text-green-600" />
        </div>
        <h2 className="text-heading-3 text-[var(--color-text-primary)] mb-2">
          Check Your Email
        </h2>
        <p className="text-body-sm text-[var(--color-text-secondary)] mb-6">
          We've sent a password reset link to <strong>{email}</strong>. 
          Please check your email and click the link to reset your password.
        </p>
        <div className="space-y-4">
          <Button
            onClick={() => router.push('/admin/login')}
            className="w-full"
          >
            Back to Login
          </Button>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Didn't receive the email? Check your spam folder or{' '}
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setError(null);
              }}
              className="text-[var(--color-primary)] hover:underline"
            >
              try again
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card-base p-8">
      <div className="text-center mb-6">
        <h1 className="text-heading-2 text-[var(--color-text-primary)] mb-2">
          Forgot Password
        </h1>
        <p className="text-body-sm text-[var(--color-text-secondary)]">
          Enter your email address and we'll send you a link to reset your password.
        </p>
      </div>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </Alert>
        )}

        <div>
          <Label htmlFor="email" className="text-body-sm font-medium text-[var(--color-text-primary)]">
            Email Address
          </Label>
          <div className="relative mt-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-[var(--color-text-secondary)]" />
            </div>
            <Input
              id="email"
              type="email"
              className="input-base pl-12"
              placeholder="Enter your email address"
              {...register('email')}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
          </div>
          {errors.email && (
            <p id="email-error" className="mt-1 text-sm text-[var(--color-error)]">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <Button
            type="submit"
            className="w-full"
            loading={isLoading}
            disabled={isLoading}
          >
            {isLoading ? 'Sending Reset Link...' : 'Send Reset Link'}
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => router.push('/admin/login')}
              className="inline-flex items-center text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Login
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
