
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
          <path d="M12 2a5 5 0 0 1 5 5c0 1.5-.6 2.8-1.6 3.7" />
          <path d="M12 2a5 5 0 0 0-5 5c0 1.5.6 2.8 1.6 3.7" />
          <path d="M12 10.7V22" />
          <path d="M7 15h10" />
          <path d="M7 19h10" />
        </svg>
      </div>
      <h1 className="text-lg font-bold font-headline tracking-tight">
        TalentTrack AI
      </h1>
    </Link>
  );
}
