import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/new_logo.png";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) navigate("/quotes", { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = isSignUp
      ? await signUp(email, password)
      : await signIn(email, password);

    setIsLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else if (isSignUp) {
      toast({
        title: "Account created",
        description: "Please check your email to verify your account before signing in.",
      });
      setIsSignUp(false);
    } else {
      navigate("/quotes");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Helmet>
        <title>Staff Login — Capricorn Drapery Barbados</title>
        <meta name="description" content="Staff sign-in for the Capricorn Drapery quotation system. Authorised personnel only." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://capricorndrapery.com/login" />
        <meta property="og:title" content="Staff Login — Capricorn Drapery" />
        <meta property="og:description" content="Staff sign-in for the Capricorn Drapery quotation system." />
        <meta property="og:url" content="https://capricorndrapery.com/login" />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <img src={logo} alt="Capricorn Drapery" className="h-20 w-20 mx-auto rounded-lg bg-foreground/10 p-1" />
          <h1 className="mt-4 text-2xl font-display text-foreground">
            {isSignUp ? "Create Account" : "Staff Login"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isSignUp ? "Sign up for the quotation system" : "Sign in to access the quotation system"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 rounded-lg border border-border">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-primary hover:underline font-medium"
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </button>
        </p>

        <div className="text-center">
          <button
            onClick={() => navigate("/")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to website
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
