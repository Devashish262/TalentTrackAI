
import Link from 'next/link';
import { Logo } from './logo';

export function LandingPageFooter() {
    return (
        <footer className="border-t">
            <div className="container py-12">
                <div className="grid gap-8 md:grid-cols-3">
                    <div className="space-y-4">
                        <Logo />
                        <p className="text-sm text-muted-foreground max-w-xs">The future of HR is intelligent. Streamline your processes from recruitment to retirement.</p>
                    </div>
                    <div className="grid grid-cols-2 md:col-span-2 gap-8">
                        <div className="space-y-3">
                            <h4 className="font-semibold">Quick Links</h4>
                            <ul className="space-y-2 text-sm">
                                <li><Link href="/" className="text-muted-foreground hover:text-primary">Home</Link></li>
                                <li><Link href="/about" className="text-muted-foreground hover:text-primary">About Us</Link></li>
                                <li><Link href="/contact" className="text-muted-foreground hover:text-primary">Contact</Link></li>
                                 <li><Link href="/login" className="text-muted-foreground hover:text-primary">Login</Link></li>
                            </ul>
                        </div>
                         <div className="space-y-3">
                            <h4 className="font-semibold">Legal</h4>
                            <ul className="space-y-2 text-sm">
                                <li><a href="#" className="text-muted-foreground hover:text-primary">Privacy Policy</a></li>
                                <li><a href="#" className="text-muted-foreground hover:text-primary">Terms of Service</a></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            <div className="border-t py-4">
                 <div className="container flex items-center justify-center text-xs text-muted-foreground">
                    <p>© {new Date().getFullYear()} TalentTrack AI. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
