import Link from 'next/link';
import { button, card } from '@/components/ui/styles';

export default function Forbidden() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className={`${card} max-w-md p-8 text-center`}>
        <h1 className="mb-2 font-heading text-2xl font-bold text-ink">You don&apos;t have access to this page</h1>
        <p className="mb-6 text-ink-muted">Sign in with an account that has access, or go back to the directory.</p>
        <div className="flex justify-center gap-3">
          <Link href="/" className={button('primary')}>
            Back to directory
          </Link>
          <Link href="/login" className={button('secondary')}>
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
