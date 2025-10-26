'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// Mock user data for demonstration
const mockUsers = {
  'admin@example.com': { role: 'Management Admin' },
  'recruiter@example.com': { role: 'HR Recruiter' },
  'manager@example.com': { role: 'Senior Manager' },
  'employee@example.com': { role: 'Employee' },
  'candidate@example.com': { role: 'Candidate' },
};

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required (any password will work for demo).' }),
});

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    
    // Mock authentication logic
    setTimeout(() => {
        const user = (mockUsers as any)[values.email];
        if (user) {
            // Simulate successful login by storing role in session storage
            sessionStorage.setItem('userRole', user.role);
            sessionStorage.setItem('userEmail', values.email);
            
            toast({
                title: 'Login Successful',
                description: `Welcome back! You are logged in as ${user.role}.`,
            });
            router.push('/dashboard');
        } else {
            setError('Invalid email address. Please use one of the test accounts.');
        }
        setIsLoading(false);
    }, 1000);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md space-y-6">
        <Card>
          <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
              <Logo />
            </div>
            <CardTitle className="text-2xl font-headline">Login</CardTitle>
            <CardDescription>
              Enter credentials for a test role below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="role@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} defaultValue="password" />
                      </FormControl>
                       <FormDescription>Any password will work for the demo.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Login
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Alert>
          <AlertTitle className="font-headline">Test Accounts</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                {Object.entries(mockUsers).map(([email, {role}]) => (
                    <li key={email}>
                        <span className="font-semibold">{role}:</span> <code className="font-code">{email}</code>
                    </li>
                ))}
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
