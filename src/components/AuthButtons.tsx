'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { button } from '@/components/ui/styles';
import { signOut, useSession } from '@/lib/auth/client';

export function AuthButtons() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const handleSignOut = async () => {
    await signOut();
    router.refresh();
  };

  if (isPending) {
    return <span aria-hidden="true" className="inline-block h-9 w-24 animate-pulse bg-surface-muted" />;
  }

  if (session) {
    return (
      <button type="button" onClick={handleSignOut} className={button('secondary')}>
        Sign out
      </button>
    );
  }

  return (
    <Link href="/login" className={button('secondary')}>
      Sign in
    </Link>
  );
}
