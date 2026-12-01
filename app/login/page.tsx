"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, KeyRound, Loader2, Lock, Mail } from "lucide-react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { FieldShell, PillButton, fieldInputClass } from "@/components/v2/ui";
import { useAuth } from "@/lib/auth-context";
import { postLoginOtpRequest } from "@/lib/api/auth";
import { readReturnPathFromSearch, safeReturnPath, signupHref } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";

const identifier = z
  .string()
  .trim()
  .max(120)
  .refine((v) => /^\S+@\S+\.\S+$/.test(v) || /^\+?[\d\s()-]{7,20}$/.test(v), "Enter a valid email or phone number");

const schema = z.object({
  email: identifier,
  password: z.string().min(1, "Password is required").max(200),
  remember: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

function OtpPanel({ initialIdentifier, onDone, onBack }: { initialIdentifier: string; onDone: () => void; onBack: () => void }) {
  const { loginWithOtp } = useAuth();
  const [id, setId] = useState(initialIdentifier);
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    const parsed = identifier.safeParse(id);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter your email or phone");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await postLoginOtpRequest(id);
      setSentTo(res.destination);
      toast.success(res.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send the code");
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await loginWithOtp(id, code, true);
      toast.success("Welcome back!");
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <FieldShell label="Email or phone" icon={<Mail />} htmlFor="otp-id">
        <input id="otp-id" value={id} onChange={(e) => setId(e.target.value)} disabled={sentTo !== undefined} placeholder="you@example.com or +92 3XX…" className={fieldInputClass} autoComplete="username" />
      </FieldShell>
      {sentTo !== undefined ? (
        <>
          <p className="text-[14px] text-ink-500">
            {sentTo ? `We emailed a 6-digit code to ${sentTo}.` : "If an account matches, we emailed it a 6-digit code."} It expires in 10 minutes.
          </p>
          <FieldShell label="6-digit code" icon={<KeyRound />} htmlFor="otp-code">
            <input
              id="otp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              className={cn(fieldInputClass, "tracking-[0.5em]")}
            />
          </FieldShell>
        </>
      ) : null}
      {error ? <p className="text-[13px] font-medium text-red-600">{error}</p> : null}
      <PillButton variant="dark" block loading={busy} disabled={busy} onClick={sentTo === undefined ? send : verify}>
        {sentTo === undefined ? "Send code" : "Verify & sign in"}
      </PillButton>
      <div className="flex justify-between text-[13px]">
        <button type="button" onClick={onBack} className="text-ink-500 hover:text-ink-950">
          ← Use password instead
        </button>
        {sentTo !== undefined ? (
          <button type="button" onClick={send} disabled={busy} className="font-medium text-brand hover:underline">
            Resend code
          </button>
        ) : null}
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, login } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [mode, setMode] = useState<"password" | "otp">("password");

  const returnTo = useMemo(() => safeReturnPath(readReturnPathFromSearch(searchParams), "/account"), [searchParams]);

  useEffect(() => {
    if (searchParams.get("verified") === "1") {
      toast.success("Email verified! You can sign in now.");
    }
  }, [searchParams]);

  useEffect(() => {
    if (!loading && user) {
      router.replace(returnTo);
    }
  }, [loading, user, returnTo, router]);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.email, values.password, values.remember);
      toast.success("Welcome back!");
      router.replace(returnTo);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Sign in failed";
      toast.error(msg);
      if (msg.toLowerCase().includes("verify")) {
        router.push("/verify-email");
      }
    }
  };

  if (loading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 className="size-8 animate-spin text-ink-300" />
      </div>
    );
  }

  return (
    <AuthLayout
      title="Welcome"
      accent="back."
      subtitle="Sign in to view your booking and rent schedule."
      footer={
        <>
          New to Stay Inn?{" "}
          <Link href="/booking" className="font-medium text-ink-950 hover:text-brand">
            Book a seat
          </Link>{" "}
          or{" "}
          <Link href={signupHref(returnTo)} className="font-medium text-ink-950 hover:text-brand">
            create your account
          </Link>
          .
        </>
      }
    >
      {mode === "otp" ? (
        <OtpPanel initialIdentifier={getValues("email")} onBack={() => setMode("password")} onDone={() => router.replace(returnTo)} />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
          <div>
            <FieldShell label="Email or phone" icon={<Mail />} htmlFor="email" invalid={!!errors.email}>
              <input id="email" type="text" autoComplete="username" placeholder="you@example.com" className={fieldInputClass} aria-invalid={!!errors.email} {...register("email")} />
            </FieldShell>
            {errors.email ? <p className="mt-1.5 text-[13px] font-medium text-red-600">{errors.email.message}</p> : null}
          </div>

          <div>
            <FieldShell label="Password" icon={<Lock />} htmlFor="password" invalid={!!errors.password}>
              <span className="flex items-center gap-2">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={fieldInputClass}
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                <button type="button" onClick={() => setShowPw((v) => !v)} className="text-ink-500 transition-colors hover:text-ink-950" aria-label={showPw ? "Hide password" : "Show password"}>
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </FieldShell>
            {errors.password ? <p className="mt-1.5 text-[13px] font-medium text-red-600">{errors.password.message}</p> : null}
          </div>

          <div className="flex items-center justify-between text-[14px]">
            <label className="flex cursor-pointer items-center gap-2 text-ink-500 select-none">
              <input type="checkbox" className="size-4 rounded accent-ink-950" {...register("remember")} />
              Remember me
            </label>
            <Link href="/forgot-password" className="font-medium text-brand hover:underline">
              Forgot password?
            </Link>
          </div>

          <PillButton type="submit" variant="dark" block loading={isSubmitting} disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign in"}
          </PillButton>

          <div className="flex items-center gap-4 text-[13px] text-ink-300">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={() => setMode("otp")}
            className="rounded-full border border-line py-3.5 text-[15px] font-semibold text-ink-950 transition-colors hover:border-ink-950"
          >
            Continue with phone (OTP)
          </button>
        </form>
      )}
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="size-8 animate-spin text-ink-300" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
