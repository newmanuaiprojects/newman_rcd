'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthCard, AuthError } from '@/components/AuthCard';
import { Field, input } from '@/components/FormFields';
import { button, textLink } from '@/components/ui/styles';
import { signIn } from '@/lib/auth/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error } = await signIn.email({ email, password, callbackURL: '/' });

    if (error) {
      setError(error.message ?? 'Sign in failed. Try again.');
      setIsLoading(false);
    } else {
      router.push('/');
    }
  };

  return (
    <AuthCard
      title="Sign in to your account"
      prompt={
        <>
          Or{' '}
          <Link href="/signup" className={`font-medium ${textLink}`}>
            create a new account
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-6">
        <AuthError message={error} />
        <Field id="email" label="Email address">
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@newmanu.edu"
            className={input}
          />
        </Field>
        <Field id="password" label="Password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={input}
          />
        </Field>
        <button type="submit" disabled={isLoading} className={button('primary', 'w-full')}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthCard>
  );
}
