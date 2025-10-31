import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Package, Mail, Lock, User, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { supabase } from "../utils/supabase/client";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface SignupScreenProps {
  onSignup: (userId: string, email: string, accessToken: string) => void;
  onNavigateToLogin: () => void;
}

export function SignupScreen({ onSignup, onNavigateToLogin }: SignupScreenProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    
    try {
      // Call server signup endpoint
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5b4b2a1/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ email, password, name }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Signup error:", data.error);
        const errorMsg = data.error || "Failed to create account";
        if (errorMsg.includes("already registered")) {
          toast.error("Email already registered. Please sign in instead!");
        } else {
          toast.error(errorMsg);
        }
        setLoading(false);
        return;
      }

      // Now sign in the user
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        console.error("Auto sign-in error:", signInError);
        toast.success("Account created! Please sign in.");
        onNavigateToLogin();
        setLoading(false);
        return;
      }

      if (signInData?.session?.access_token && signInData?.user) {
        toast.success("Account created successfully!");
        onSignup(signInData.user.id, signInData.user.email || email, signInData.session.access_token);
      }
    } catch (error) {
      console.error("Signup exception:", error);
      toast.error("Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-background via-primary/5 to-background">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-primary/20 to-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(16, 185, 129, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.5) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      <div className="w-full max-w-6xl mx-auto px-4 py-8 flex items-center justify-center gap-12 relative z-10">
        {/* Left side - Branding */}
        <div className="hidden lg:flex flex-col space-y-6 flex-1 animate-fade-in">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 bg-primary/10 px-4 py-2 rounded-full animate-bounce-in">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm text-primary">Join Thousands of Users</span>
            </div>
            <h1 className="text-5xl leading-tight" style={{ fontFamily: 'Lora, serif', fontWeight: 700 }}>
              Start Managing
              <br />
              <span className="text-primary">Smarter Today</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              Create your free account and experience the future of home inventory management with intelligent tracking and alerts.
            </p>
          </div>

          {/* Feature highlights */}
          <div className="space-y-4 pt-8">
            <div className="flex items-start gap-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: '1.125rem' }}>100% Free Forever</h4>
                <p className="text-sm text-muted-foreground">No credit card required, no hidden fees</p>
              </div>
            </div>
            <div className="flex items-start gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: '1.125rem' }}>Instant Setup</h4>
                <p className="text-sm text-muted-foreground">Get started in less than 2 minutes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Signup form */}
        <div className="w-full max-w-md animate-slide-up">
          <Card className="border-2 shadow-2xl backdrop-blur-sm bg-card/95 hover:shadow-[0_20px_70px_-15px_rgba(16,185,129,0.3)] transition-all duration-500">
            <div className="p-10 space-y-8">
              {/* Header */}
              <div className="text-center space-y-3">
                <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 flex items-center justify-center mb-6 shadow-xl animate-bounce-in relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  <Package className="h-10 w-10 text-white relative z-10" />
                </div>
                <h2 style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: '2rem', marginBottom: '0.5rem' }}>
                  Create Account
                </h2>
                <p className="text-muted-foreground text-base">
                  Start your inventory journey
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm" />
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-all duration-300 group-focus-within:text-primary group-focus-within:scale-110 z-10" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-12 pr-4 h-14 border-2 transition-all duration-300 focus:scale-[1.01] focus:border-primary focus:shadow-lg focus:shadow-primary/10 relative"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm" />
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-all duration-300 group-focus-within:text-primary group-focus-within:scale-110 z-10" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12 pr-4 h-14 border-2 transition-all duration-300 focus:scale-[1.01] focus:border-primary focus:shadow-lg focus:shadow-primary/10 relative"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm" />
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-all duration-300 group-focus-within:text-primary group-focus-within:scale-110 z-10" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-12 pr-4 h-14 border-2 transition-all duration-300 focus:scale-[1.01] focus:border-primary focus:shadow-lg focus:shadow-primary/10 relative"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm" />
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-all duration-300 group-focus-within:text-primary group-focus-within:scale-110 z-10" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-12 pr-4 h-14 border-2 transition-all duration-300 focus:scale-[1.01] focus:border-primary focus:shadow-lg focus:shadow-primary/10 relative"
                      required
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 text-base font-medium ripple shadow-xl hover:shadow-2xl transition-all duration-300 bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/90 hover:via-primary hover:to-primary relative overflow-hidden group mt-8"
                  disabled={loading}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  <span className="relative z-10">
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating your account...
                      </span>
                    ) : (
                      "Create My Account"
                    )}
                  </span>
                </Button>
              </form>

              {/* Footer */}
              <div className="relative pt-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/50" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-card px-3 py-1 text-muted-foreground rounded-full">or</span>
                </div>
              </div>

              <div className="text-center pb-2">
                <p className="text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={onNavigateToLogin}
                    className="text-primary font-semibold hover:underline transition-all duration-200 hover:text-primary/80 inline-flex items-center gap-1"
                  >
                    Sign in instead
                    <Sparkles className="h-3 w-3" />
                  </button>
                </p>
              </div>
            </div>
          </Card>

          {/* Trust indicators */}
          <div className="mt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2 group cursor-default">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <ShieldCheck className="h-4 w-4 text-primary" />
              </div>
              <span className="font-medium">Secure</span>
            </div>
            <div className="flex items-center gap-2 group cursor-default">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Package className="h-4 w-4 text-primary" />
              </div>
              <span className="font-medium">Reliable</span>
            </div>
            <div className="flex items-center gap-2 group cursor-default">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <span className="font-medium">Modern</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
