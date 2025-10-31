
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppearanceSettings } from "./appearance-settings";
import type { Employee } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const userStr = sessionStorage.getItem('mockUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, []);

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast({
      title: "Profile Updated",
      description: "Your changes have been saved (simulated).",
    });
  };

  if (!currentUser) {
    return null; // Or a loading spinner
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your account settings and application preferences."
      />
      <div className="grid gap-6 max-w-4xl mx-auto">
        <form onSubmit={handleSave}>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Profile</CardTitle>
              <CardDescription>
                This is how others will see you on the site.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" defaultValue={currentUser.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue={currentUser.email} readOnly />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit">Save</Button>
            </CardFooter>
          </Card>
        </form>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Appearance</CardTitle>
            <CardDescription>
              Customize the appearance of the app.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <AppearanceSettings />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

    