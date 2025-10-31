import Image from "next/image";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { LandingPageHeader } from "@/components/landing-page-header";
import { LandingPageFooter } from "@/components/landing-page-footer";

const teamMembers = [
    {
        name: "Alex Johnson",
        role: "Chief Executive Officer",
        imageId: "avatar-2"
    },
    {
        name: "Maria Garcia",
        role: "Chief Technology Officer",
        imageId: "avatar-1"
    },
    {
        name: "David Smith",
        role: "Head of Product",
        imageId: "avatar-4"
    }
];

export default function AboutPage() {
    const aboutHeroImage = PlaceHolderImages.find(p => p.id === "landing-hero");
    
    return (
        <div className="flex flex-col min-h-screen bg-background/95">
            <LandingPageHeader />
            <main className="flex-1">
                <PageHeader 
                    title="About TalentTrack AI"
                    description="We are a team of innovators passionate about revolutionizing the HR industry through intelligent technology."
                    className="container text-center"
                />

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
                
                 <section className="w-full pb-20 md:pb-32 bg-muted/50">
                    <div className="container px-4 md:px-6">
                        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl">Meet the Team</h2>
                                <p className="max-w-[900px] text-muted-foreground md:text-lg">
                                    The innovators behind the platform.
                                </p>
                            </div>
                        </div>
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
                            {teamMembers.map(member => {
                                const memberImage = PlaceHolderImages.find(p => p.id === member.imageId);
                                return (
                                <Card key={member.name} className="text-center shadow-lg">
                                    <CardContent className="p-6">
                                         {memberImage && (
                                             <Image
                                                src={memberImage.imageUrl}
                                                alt={member.name}
                                                data-ai-hint={memberImage.imageHint}
                                                width={120}
                                                height={120}
                                                className="mx-auto rounded-full mb-4 border-4 border-primary/10"
                                            />
                                        )}
                                        <h3 className="font-bold font-headline text-xl">{member.name}</h3>
                                        <p className="text-muted-foreground">{member.role}</p>
                                    </CardContent>
                                </Card>
                            )})}
                        </div>
                    </div>
                </section>
            </main>
            <LandingPageFooter />
        </div>
    );
}
