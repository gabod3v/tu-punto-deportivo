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
          className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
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
              className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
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
              placeholder="tu@correo.com"
              className={`min-h-[48px] w-full rounded-xl border bg-[var(--tpd-input)] px-4 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:outline-none ${
                errors.email
                  ? "border-rose-500/70 focus:border-rose-400"
                  : "border-[var(--tpd-border-strong)] focus:border-[var(--brand-accent)]"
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
              className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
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
                className={`min-h-[48px] w-full rounded-xl border bg-[var(--tpd-input)] pl-4 pr-12 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:outline-none ${
                  errors.password
                    ? "border-rose-500/70 focus:border-rose-400"
                    : "border-[var(--tpd-border-strong)] focus:border-[var(--brand-accent)]"
                }`}
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[var(--tpd-text-muted)] transition-colors hover:bg-[var(--tpd-tile)] hover:text-[var(--tpd-text)]"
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

      <p className="text-center text-sm text-[var(--tpd-text-muted)]">
        ¿Aún no tienes una cuenta?{" "}
        <Link
          href="/registro"
          className="font-medium text-[var(--tpd-text)] underline underline-offset-4 transition-opacity hover:opacity-80"
        >
          Regístrate aquí
        </Link>
      </p>
    </div>
  );
}
