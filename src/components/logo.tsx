
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/dashboard" className={cn('flex items-center gap-2.5 text-primary', className)}>
      <div className="w-7 h-7 flex items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full h-full"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M12 11.5a4.5 4.5 0 0 1 0 9" />
          <path d="M20.5 11.5a4.5 4.5 0 0 0 0 9" />
        </svg>
      </div>
      <h1 className="text-lg font-bold font-headline tracking-tight">
        TalentTrack AI
      </h1>
    </Link>
  );
}
