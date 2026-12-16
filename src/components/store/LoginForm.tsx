"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface LoginFormProps {
  redirectTo?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeRedirect(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  return trimmed;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const { refresh } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState<{
    email?: boolean;
    password?: boolean;
  }>({});
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
      return "Ingresa un correo electrónico válido.";
    }
    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (!value) {
      return "Ingresa tu contraseña.";
    }
    return undefined;
  };

  const handleFillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
    setServerError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    setTouched({ email: true, password: true });
    setErrors({ email: emailErr, password: passwordErr });
    setServerError(null);

    if (emailErr) {
      emailRef.current?.focus();
      return;
    }
    if (passwordErr) {
      passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = (await response.json()) as {
        user?: { role: string };
        error?: string;
      };

      if (!response.ok || !data.user) {
        setServerError(data.error || "Correo o contraseña incorrectos.");
        setSubmitting(false);
        return;
      }

      await refresh();

      const safeRedirect = sanitizeRedirect(redirectTo);
      const destination =
        safeRedirect ?? (data.user.role === "ADMIN" ? "/admin" : "/cuenta");

      router.push(destination);
      router.refresh();
    } catch {
      setServerError(
        "No pudimos conectarnos con el servidor. Intenta nuevamente."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100"
        >
          <AlertTriangle
            className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-400"
            aria-hidden="true"
          />
          <p>{serverError}</p>
        </div>
      ) : null}

      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <fieldset className="space-y-5">
          <legend className="sr-only">Credenciales de acceso</legend>

          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-neutral-300"
            >
              Correo electrónico
            </label>
            <input
              ref={emailRef}
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email)
                  setErrors((prev) => ({ ...prev, email: undefined }));
                if (serverError) setServerError(null);
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, email: true }));
                setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
              }}
              aria-invalid={Boolean(touched.email && errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              placeholder="cliente@orbita.test"
              className={`min-h-[48px] w-full rounded-xl border bg-[#181818] px-4 text-base text-white placeholder:text-neutral-500 transition-colors focus:outline-none ${
                errors.email
                  ? "border-rose-500/70 focus:border-rose-400"
                  : "border-white/[0.12] focus:border-white"
              }`}
            />
            {errors.email ? (
              <p
                id="login-email-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-300"
              >
                {errors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium text-neutral-300"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                ref={passwordRef}
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                  if (serverError) setServerError(null);
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, password: true }));
                  setErrors((prev) => ({
                    ...prev,
                    password: validatePassword(password),
                  }));
                }}
                aria-invalid={Boolean(touched.password && errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                placeholder="Ingresa tu contraseña"
                className={`min-h-[48px] w-full rounded-xl border bg-[#181818] pl-4 pr-12 text-base text-white placeholder:text-neutral-500 transition-colors focus:outline-none ${
                  errors.password
                    ? "border-rose-500/70 focus:border-rose-400"
                    : "border-white/[0.12] focus:border-white"
                }`}
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password ? (
              <p
                id="login-password-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-300"
              >
                {errors.password}
              </p>
            ) : null}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={submitting}
          className="btn-nike flex min-h-[52px] w-full items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
              Iniciando sesión...
            </>
          ) : (
            <>
              Iniciar sesión
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {/* Subtle monochrome demo account fills */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#141414] p-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-400">
          Acceso rápido de demostración
        </p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              handleFillDemo("cliente@orbita.test", "cliente1234")
            }
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-[#181818] px-3 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-white/40 hover:text-white"
          >
            <User className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
            Rellenar Cliente
          </button>
          <button
            type="button"
            onClick={() => handleFillDemo("admin@orbita.test", "admin1234")}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-white/[0.18] bg-white/[0.06] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-white/50 hover:bg-white/[0.12]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-neutral-300" aria-hidden="true" />
            Rellenar Admin
          </button>
        </div>
        <p className="mt-2.5 font-mono text-[11px] leading-relaxed text-neutral-500">
          Cliente: cliente@orbita.test / cliente1234
          <br />
          Admin: admin@orbita.test / admin1234
        </p>
      </div>

      <p className="text-center text-sm text-neutral-400">
        ¿Aún no tienes una cuenta?{" "}
        <Link
          href="/registro"
          className="font-medium text-white underline underline-offset-4 transition-colors hover:text-neutral-300"
        >
          Regístrate aquí
        </Link>
      </p>
    </div>
  );
}
