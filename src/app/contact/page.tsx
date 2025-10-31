
"use client";

import { PageHeader } from "@/components/page-header";
import { LandingPageHeader } from "@/components/landing-page-header";
import { LandingPageFooter } from "@/components/landing-page-footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Mail, Phone, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ContactPage() {
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        toast({
            title: "Message Sent!",
            description: "Thank you for contacting us. We'll get back to you shortly.",
        });
        (e.target as HTMLFormElement).reset();
    }

    return (
        <div className="flex flex-col min-h-screen bg-background/95">
            <LandingPageHeader />
            <main className="flex-1">
                <PageHeader 
                    title="Get in Touch"
                    description="We'd love to hear from you. Whether you have a question, feedback, or need assistance, we're here to help."
                    className="container text-center"
                />
                
                <section className="w-full pb-20 md:pb-32">
                    <div className="container grid gap-12 px-4 md:px-6 lg:grid-cols-2 lg:gap-24">
                        <Card className="shadow-lg">
                            <CardHeader>
                                <CardTitle className="font-headline">Send us a Message</CardTitle>
                                <CardDescription>Fill out the form and our team will get back to you within 24 hours.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form className="space-y-4" onSubmit={handleSubmit}>
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input id="name" placeholder="Your Name" required/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" placeholder="your.email@example.com" required/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="message">Message</Label>
                                        <Textarea id="message" placeholder="How can we help you?" required/>
                                    </div>
                                    <Button type="submit" className="w-full">Send Message</Button>
                                </form>
                            </CardContent>
                        </Card>
                        <div className="space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold font-headline mb-4">Contact Information</h2>
                                <p className="text-muted-foreground mb-6">Our team is available from 9 AM to 5 PM, Monday to Friday.</p>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                                            <Mail className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">Email</h3>
                                            <a href="mailto:support@talenttrackai.com" className="text-muted-foreground hover:text-primary">support@talenttrackai.com</a>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                                            <Phone className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">Phone</h3>
                                            <p className="text-muted-foreground">(123) 456-7890</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                                            <MapPin className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">Office Address</h3>
                                            <p className="text-muted-foreground">123 Innovation Drive, Tech City, 12345</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            <LandingPageFooter />
        </div>
    );
}
