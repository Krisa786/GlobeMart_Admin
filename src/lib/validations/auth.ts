/**
 * Authentication validation schemas using Zod
 * Aligns with backend validation requirements
 */

import { z } from 'zod';

// Login form validation
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

// 2FA verification validation
export const twoFactorSchema = z.object({
  code: z
    .string()
    .min(1, 'Verification code is required')
    .regex(/^[0-9]{6}$/, 'Please enter a valid 6-digit code'),
});

// Backup code validation
export const backupCodeSchema = z.object({
  backupCode: z
    .string()
    .min(1, 'Backup code is required')
    .regex(/^[A-Z0-9]{8,12}$/, 'Please enter a valid backup code'),
});

// Combined 2FA form validation (TOTP or backup code)
export const twoFactorFormSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('totp'),
    code: z
      .string()
      .min(1, 'Verification code is required')
      .regex(/^[0-9]{6}$/, 'Please enter a valid 6-digit code'),
  }),
  z.object({
    type: z.literal('backup'),
    backupCode: z
      .string()
      .min(1, 'Backup code is required')
      .regex(/^[A-Z0-9]{8,12}$/, 'Please enter a valid backup code'),
  }),
]);

// Password reset form validation
export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  confirmPassword: z
    .string()
    .min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Forgot password form validation
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
});

// Invite acceptance form validation
export const inviteAcceptanceSchema = z.object({
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  confirmPassword: z
    .string()
    .min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Type exports for use in components
export type LoginFormData = z.infer<typeof loginSchema>;
export type TwoFactorFormData = z.infer<typeof twoFactorSchema>;
export type BackupCodeFormData = z.infer<typeof backupCodeSchema>;
export type TwoFactorFormSchema = z.infer<typeof twoFactorFormSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type InviteAcceptanceFormData = z.infer<typeof inviteAcceptanceSchema>;

// Error message helpers
export const getFieldError = (errors: Record<string, { message?: string }> | undefined, field: string): string | undefined => {
  return errors?.[field]?.message;
};

// Validation helpers
export const validateEmail = (email: string): boolean => {
  return z.string().email().safeParse(email).success;
};

export const validatePassword = (password: string): boolean => {
  return z.string().min(8).safeParse(password).success;
};

export const validateTOTPCode = (code: string): boolean => {
  return z.string().regex(/^[0-9]{6}$/).safeParse(code).success;
};

export const validateBackupCode = (code: string): boolean => {
  return z.string().regex(/^[A-Z0-9]{8,12}$/).safeParse(code).success;
};
