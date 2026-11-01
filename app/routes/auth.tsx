
import type { Route } from "./+types/auth";
import { supabase } from "~/lib/supabase";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import type { FormEvent } from "react";

export const meta: Route.MetaFunction = () => [
  { title: "Resumind | Auth" },
  { name: "description", content: "Log into your account" },
];

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const next = new URLSearchParams(location.search).get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (!mounted) return;

      setIsAuthenticated(Boolean(data.session));
      setIsLoading(false);

      if (data.session) {
        navigate(next);
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setIsAuthenticated(Boolean(session));

      if (session) {
        navigate(next);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [navigate, next]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          setIsAuthenticated(true);
          navigate(next);
        } else {
          setMessage(
            "Account created! Check your email for a confirmation link before logging in."
          );
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          setIsAuthenticated(true);
          navigate(next);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setError("");
    setMessage("");
    setIsLoading(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
    } else {
      setIsAuthenticated(false);
      setEmail("");
      setPassword("");
    }

    setIsLoading(false);
  };

  return (
    <main className="bg-[url('/images/bg-auth.svg')] bg-cover bg-no-repeat min-h-screen flex items-center justify-center p-4">
      <div className="gradient-border shadow-xl rounded-3xl p-2 max-w-md w-full">
        <section className="flex flex-col gap-6 bg-white rounded-2xl p-8 sm:p-10 text-center">
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-4xl font-extrabold tracking-tight">
              Welcome
            </h1>

            <h2 className="text-sm text-gray-500 font-normal">
              {isAuthenticated
                ? "You're Logged In"
                : isSignUp
                  ? "Create Your Account"
                  : "Log In To Continue Your Journey"}
            </h2>
          </div>

          {isLoading ? (
            <button className="auth-button animate-pulse" disabled>
              <p>Loading...</p>
            </button>
          ) : isAuthenticated ? (
            <button className="auth-button" onClick={handleSignOut}>
              <p>Log Out</p>
            </button>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 text-left"
            >
              <label className="flex flex-col gap-2 text-sm font-medium">
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-500"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium">
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  minLength={6}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-500"
                />
              </label>

              {error && (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}

              {message && (
                <p className="text-sm text-green-700" role="status">
                  {message}
                </p>
              )}

              <button type="submit" className="auth-button">
                <p>{isSignUp ? "Create Account" : "Log In"}</p>
              </button>

              <button
                type="button"
                className="text-sm text-gray-600 underline"
                onClick={() => {
                  setIsSignUp((current) => !current);
                  setError("");
                  setMessage("");
                }}
              >
                {isSignUp
                  ? "Already have an account? Log in"
                  : "New here? Create an account"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
};

export default Auth;
