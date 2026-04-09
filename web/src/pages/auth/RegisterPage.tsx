import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { AxiosError } from 'axios';

import { registerSchema, type RegisterFormData } from '@/schemas/authSchemas';
import { useRegister } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const strengthChecks = [
  { label: '8+ characters', test: (v: string) => v.length >= 8 },
  { label: 'Uppercase', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'Number', test: (v: string) => /[0-9]/.test(v) },
  { label: 'Special char', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

function PasswordStrengthMeter({ password }: { password: string }) {
  const passed = strengthChecks.filter((c) => c.test(password)).length;

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i < passed
                ? passed <= 1
                  ? 'bg-red-400'
                  : passed <= 2
                    ? 'bg-amber-400'
                    : passed <= 3
                      ? 'bg-zinc-400'
                      : 'bg-emerald-400'
                : 'bg-muted'
            }`}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
        {strengthChecks.map((c) => (
          <li
            key={c.label}
            className={
              c.test(password) ? 'text-zinc-300' : 'text-muted-foreground'
            }
          >
            {c.test(password) ? '✓' : '○'} {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: standardSchemaResolver(registerSchema),
  });

  const passwordValue = watch('password') ?? '';

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      password: data.password,
    });
  };

  const apiError = registerMutation.error as AxiosError<{
    detail?: string;
    fieldErrors?: Record<string, string>;
  }> | null;

  const serverFieldErrors = apiError?.response?.data?.fieldErrors;
  const errorMessage =
    apiError?.response?.data?.detail ??
    (apiError ? 'Something went wrong. Please try again.' : null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-mono text-2xl font-bold text-white">MHB</h1>
        <h2 className="mt-4 text-2xl font-semibold text-foreground">
          Create account
        </h2>
        <p className="text-sm text-muted-foreground">Open your digital wallet</p>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-red-400">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            placeholder="John Doe"
            autoComplete="name"
            aria-invalid={!!errors.fullName}
            {...register('fullName')}
          />
          {(errors.fullName || serverFieldErrors?.fullName) && (
            <p className="text-xs text-red-400">
              {errors.fullName?.message ?? serverFieldErrors?.fullName}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
          {(errors.email || serverFieldErrors?.email) && (
            <p className="text-xs text-red-400">
              {errors.email?.message ?? serverFieldErrors?.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+255712345678"
            autoComplete="tel"
            aria-invalid={!!errors.phone}
            {...register('phone')}
          />
          {(errors.phone || serverFieldErrors?.phone) && (
            <p className="text-xs text-red-400">
              {errors.phone?.message ?? serverFieldErrors?.phone}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <button
              type="button"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowPassword((v) => !v)}
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-400">{errors.password.message}</p>
          )}
          {passwordValue.length > 0 && (
            <PasswordStrengthMeter password={passwordValue} />
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-red-400">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={registerMutation.isPending}
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Creating account…
            </>
          ) : (
            'Create account'
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/login"
          className="text-foreground underline underline-offset-4 hover:text-primary"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
