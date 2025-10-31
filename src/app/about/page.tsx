import Image from "next/image";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { LandingPageHeader } from "@/components/landing-page-header";
import { LandingPageFooter } from "@/components/landing-page-footer";

export default function AboutPage() {
    const aboutHeroImage = PlaceHolderImages.find(p => p.id === "landing-hero");
    
    return (
        <div className="flex flex-col min-h-screen bg-background/95">
            <LandingPageHeader />
            <main className="flex-1">
                <div className="container pt-20 pb-12 text-center">
                    <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl">About TalentTrack AI</h1>
                    <p className="max-w-[700px] mx-auto mt-4 text-muted-foreground md:text-xl">We are a team of innovators passionate about revolutionizing the HR industry through intelligent technology.</p>
                </div>

                <section className="w-full pb-20 md:pb-32">
                    <div className="container px-4 md:px-6">
                        {aboutHeroImage && (
                             <Image
                                src={aboutHeroImage.imageUrl}
                                alt={aboutHeroImage.description}
                                data-ai-hint={aboutHeroImage.imageHint}
                                width={1200}
                                height={500}
                                className="mx-auto aspect-[2.4/1] overflow-hidden rounded-xl object-cover"
                            />
                        )}
                        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 mt-16 max-w-5xl mx-auto">
                            <div className="space-y-4">
                                <h2 className="font-headline text-3xl font-bold">Our Mission</h2>
                                <p className="text-muted-foreground">
                                    Our mission is to empower organizations to build happier, more productive teams by providing intelligent tools that streamline HR processes. We believe that by leveraging the power of AI, we can help companies focus on their most valuable asset: their people.
                                </p>
                            </div>
                             <div className="space-y-4">
                                <h2 className="font-headline text-3xl font-bold">Our Vision</h2>
                                <p className="text-muted-foreground">
                                    We envision a future where HR is not about administrative burdens, but about strategic partnership. TalentTrack AI aims to be the leading platform that transforms HR into a data-driven, people-centric function that drives business growth and employee well-being.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            <LandingPageFooter />
        </div>
    );
}
