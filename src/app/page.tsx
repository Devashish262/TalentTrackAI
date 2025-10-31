
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Bot, Briefcase, CalendarCheck, TrendingUp, Users, Wallet } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ThemeToggle } from '@/components/theme-toggle';

const roles = [
    {
        icon: Briefcase,
        title: "Management & Admins",
        description: "Oversee operations, manage user roles, and access high-level analytics on workforce productivity and sentiment.",
        imageId: "role-admin"
    },
    {
        icon: Users,
        title: "HR Recruiters",
        description: "Utilize AI-powered tools to rank resumes, manage candidates, and conduct interactive screening interviews.",
        imageId: "role-hr"
    },
    {
        icon: TrendingUp,
        title: "Senior Managers",
        description: "Track team performance, conduct AI-assisted reviews, and monitor employee attendance and engagement.",
        imageId: "role-manager"
    },
    {
        icon: Wallet,
        title: "Employees",
        description: "Access personal dashboards, view pay slips, track performance goals, and submit anonymous feedback.",
        imageId: "role-employee"
    },
    {
        icon: Bot,
        title: "Candidates",
        description: "Engage in AI-driven screening interviews and experience a streamlined, modern application process.",
        imageId: "role-candidate"
    },
    {
        icon: CalendarCheck,
        title: "Payroll Specialists",
        description: "Process payroll efficiently, view payment histories, and manage salary-related data across the organization.",
        imageId: "role-payroll"
    }
];

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === "landing-hero");

  return (
    <div className="flex flex-col min-h-screen bg-background/95">
      <header className="sticky top-0 z-50 p-4 md:px-6 flex justify-between items-center bg-background/80 backdrop-blur-sm border-b">
        <Logo />
        <nav className="flex gap-2 items-center">
            <ThemeToggle />
            <Button asChild>
                <Link href="/login">Login</Link>
            </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_500px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-6">
                <div className="space-y-4">
                  <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                    The Future of HR is Intelligent
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    TalentTrack AI is an all-in-one platform that streamlines your HR processes—from recruitment to retirement—powered by cutting-edge artificial intelligence.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/login">
                      Get Started <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </div>
              <Card className="overflow-hidden shadow-2xl rounded-xl">
                <CardContent className="p-0">
                  {heroImage && (
                    <Image
                      src={heroImage.imageUrl}
                      alt={heroImage.description}
                      data-ai-hint={heroImage.imageHint}
                      width={600}
                      height={400}
                      className="mx-auto aspect-video overflow-hidden rounded-xl object-cover"
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="w-full py-20 md:py-32 bg-muted/50">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl">A Tailored Experience for Every Role</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-lg lg:text-base xl:text-lg">
                            Whether you're a candidate or a CEO, TalentTrack AI provides the specific tools you need to succeed.
                        </p>
                    </div>
                </div>
                 <div className="mx-auto max-w-6xl px-4 py-12">
                    <Carousel
                        opts={{
                            align: "start",
                            loop: true,
                        }}
                        className="w-full"
                    >
                        <CarouselContent>
                        {roles.map((role, index) => {
                            const Icon = role.icon;
                            const roleImage = PlaceHolderImages.find(p => p.id === role.imageId);
                            return (
                                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                                    <div className="p-1 h-full">
                                    <Card className="flex flex-col justify-between h-full shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
                                        <CardContent className="p-0 relative">
                                            {roleImage && (
                                                <Image
                                                    src={roleImage.imageUrl}
                                                    alt={roleImage.description}
                                                    data-ai-hint={roleImage.imageHint}
                                                    width={400}
                                                    height={250}
                                                    className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            )}
                                             <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                                        </CardContent>
                                        <CardHeader className="relative -mt-16 z-10 p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-primary/80 text-primary-foreground p-3 rounded-full border-4 border-background/50 backdrop-blur-sm">
                                                    <Icon className="w-6 h-6" />
                                                </div>
                                                <CardTitle className="font-headline text-xl text-white">{role.title}</CardTitle>
                                            </div>
                                             <CardDescription className="text-gray-300 pt-2 min-h-[60px]">{role.description}</CardDescription>
                                        </CardHeader>
                                    </Card>
                                    </div>
                                </CarouselItem>
                            );
                        })}
                        </CarouselContent>
                        <CarouselPrevious className="hidden sm:flex" />
                        <CarouselNext className="hidden sm:flex" />
                    </Carousel>
                </div>
            </div>
        </section>
      </main>
      <footer className="flex items-center justify-center p-6 text-xs text-muted-foreground border-t">
        © {new Date().getFullYear()} TalentTrack AI. All rights reserved.
      </footer>
    </div>
  );
}
