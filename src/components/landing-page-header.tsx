
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact' },
];

export function LandingPageHeader() {
    const pathname = usePathname();
    return (
         <header className="sticky top-0 z-50 p-4 md:px-6 flex justify-between items-center bg-background/80 backdrop-blur-sm border-b">
            <Logo />
            <nav className="hidden md:flex gap-6 items-center">
                {navItems.map(item => (
                    <Link 
                        key={item.href}
                        href={item.href} 
                        className={cn(
                            "text-sm font-medium hover:text-primary transition-colors",
                            pathname === item.href ? "text-primary" : "text-muted-foreground"
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>
            <div className="flex gap-2 items-center">
                <ThemeToggle />
                <Button asChild>
                    <Link href="/login">Login</Link>
                </Button>
            </div>
        </header>
    );
}
