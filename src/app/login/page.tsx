
'use client';

import { useState } from 'react';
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { mockUsers } from '@/lib/mock-data';
import { ThemeToggle } from '@/components/theme-toggle';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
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
      password: 'password',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    
    await new Promise(resolve => setTimeout(resolve, 500));

    const foundUser = mockUsers.find(user => user.email === values.email);
    
    if (foundUser && values.password === 'password') {
      sessionStorage.setItem('mockUser', JSON.stringify(foundUser));
      
      toast({
        title: 'Login Successful',
        description: `Welcome back, ${foundUser.name}!`,
      });
      
      router.push('/dashboard');
    } else {
      setError('Invalid credentials. Please try again.');
    }

    setIsLoading(false);
  }

  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="hidden bg-muted lg:flex lg:flex-col items-center justify-center p-8 text-center">
         <div className="w-full max-w-md">
            <Logo />
            <h2 className="mt-6 text-3xl font-bold font-headline">
                Unlock Human Potential with AI
            </h2>
            <p className="mt-4 text-muted-foreground">
              Sign in to access your dashboard for recruitment, performance management, and more.
            </p>
         </div>
         <div className="mt-12 w-full max-w-sm text-left text-sm">
             <h3 className="font-semibold mb-2">Test Accounts:</h3>
             <ul className="space-y-1 text-muted-foreground">
                 <li><span className="font-bold text-foreground">Admin:</span> admin@example.com</li>
                 <li><span className="font-bold text-foreground">HR:</span> recruiter@example.com</li>
                 <li><span className="font-bold text-foreground">Manager:</span> manager@example.com</li>
                 <li><span className="font-bold text-foreground">Employee:</span> employee@example.com</li>
                 <li><span className="font-bold text-foreground">Candidate:</span> candidate@example.com</li>
             </ul>
             <p className="mt-2 text-xs">Default password is 'password'</p>
         </div>
      </div>
      <div className="flex items-center justify-center py-12 relative">
         <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold font-headline">Login</h1>
            <p className="text-balance text-muted-foreground">
              Enter your email below to login to your account
            </p>
          </div>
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
                        <Input type="password" {...field} />
                      </FormControl>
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
        </div>
      </div>
    </div>
  );
}
