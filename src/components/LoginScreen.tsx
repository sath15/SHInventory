import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Package, Mail, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { supabase } from "../utils/supabase/client";

interface LoginScreenProps {
  onLogin: (userId: string, email: string, accessToken: string) => void;
  onNavigateToSignup: () => void;
}

export function LoginScreen({ onLogin, onNavigateToSignup }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Login error:", error);
        if (error.message.includes("Invalid login credentials")) {
          toast.error("Invalid email or password. Don't have an account? Sign up!");
        } else {
          toast.error(error.message || "Invalid credentials");
        }
        setLoading(false);
        return;
      }

      if (data?.session?.access_token && data?.user) {
        toast.success("Welcome back!");
        onLogin(data.user.id, data.user.email || email, data.session.access_token);
      }
    } catch (error) {
      console.error("Login exception:", error);
      toast.error("Failed to sign in. Please try again.");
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
        <div className="hidden lg:flex flex-col space-y-8 flex-1 animate-fade-in">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 bg-gradient-to-r from-primary/10 to-primary/5 px-5 py-2.5 rounded-full animate-bounce-in shadow-lg border border-primary/10">
              <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">Modern Inventory Management</span>
            </div>
            <h1 className="text-6xl leading-tight tracking-tight" style={{ fontFamily: 'Lora, serif', fontWeight: 700 }}>
              Welcome to Your
              <br />
              <span className="text-primary bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">Smart Inventory</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
              Track your home inventory with ease. Never let items expire again with intelligent alerts and real-time tracking.
            </p>
          </div>

          {/* Feature highlights */}
          <div className="space-y-5 pt-4">
            <div className="flex items-start gap-4 animate-slide-up group cursor-default" style={{ animationDelay: '0.1s' }}>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:scale-110 border border-primary/10">
                <ShieldCheck className="h-6 w-6 text-primary" />
              </div>
              <div className="pt-1">
                <h4 style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: '1.125rem' }} className="mb-1">Secure & Private</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">Your data is encrypted and stored securely with enterprise-grade protection</p>
              </div>
            </div>
            <div className="flex items-start gap-4 animate-slide-up group cursor-default" style={{ animationDelay: '0.2s' }}>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:scale-110 border border-primary/10">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div className="pt-1">
                <h4 style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: '1.125rem' }} className="mb-1">Smart Tracking</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">Automatic expiry alerts and low stock notifications keep you informed</p>
              </div>
            </div>
            <div className="flex items-start gap-4 animate-slide-up group cursor-default" style={{ animationDelay: '0.3s' }}>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:scale-110 border border-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div className="pt-1">
                <h4 style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: '1.125rem' }} className="mb-1">AI-Powered Insights</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">Get intelligent recommendations based on your usage patterns</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Login form */}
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
                  Sign In
                </h2>
                <p className="text-muted-foreground text-base">
                  Access your inventory dashboard
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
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
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                        Signing in...
                      </span>
                    ) : (
                      "Sign In to Dashboard"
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
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={onNavigateToSignup}
                    className="text-primary font-semibold hover:underline transition-all duration-200 hover:text-primary/80 inline-flex items-center gap-1"
                  >
                    Create one now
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
