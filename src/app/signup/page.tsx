'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthCard, AuthError } from '@/components/AuthCard';
import { Field, input } from '@/components/FormFields';
import { button, textLink } from '@/components/ui/styles';
import { signUp } from '@/lib/auth/client';

export default function SignUpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error } = await signUp.email({ email, password, name, callbackURL: '/' });

    if (error) {
      setError(error.message ?? 'Sign up failed. Try again.');
      setIsLoading(false);
    } else {
      router.push('/');
    }
  };

  return (
    <AuthCard
      title="Create a new account"
      prompt={
        <>
          Already have an account?{' '}
          <Link href="/login" className={`font-medium ${textLink}`}>
            Sign in here
          </Link>
        </>
      }
    >
      <form onSubmit={handleSignUp} className="space-y-6">
        <AuthError message={error} />
        <Field id="name" label="Full name">
          <input
            id="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={input}
          />
        </Field>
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
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={input}
          />
        </Field>
        <button type="submit" disabled={isLoading} className={button('primary', 'w-full')}>
          {isLoading ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
    </AuthCard>
  );
}
