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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const { refresh } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState<{
    name?: boolean;
    email?: boolean;
    password?: boolean;
  }>({});
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  const validateName = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      return "Ingresa tu nombre completo (mínimo 2 caracteres).";
    }
    if (trimmed.length > 100) {
      return "El nombre es demasiado largo.";
    }
    return undefined;
  };

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
      return "Ingresa un correo electrónico válido.";
    }
    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (value.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres.";
    }
    if (value.length > 72) {
      return "La contraseña no puede superar los 72 caracteres.";
    }
    return undefined;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    setTouched({ name: true, email: true, password: true });
    setErrors({ name: nameErr, email: emailErr, password: passwordErr });
    setServerError(null);

    if (nameErr) {
      nameRef.current?.focus();
      return;
    }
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
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = (await response.json()) as {
        user?: { id: string };
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };

      if (!response.ok || !data.user) {
        if (data.fieldErrors) {
          const nextFieldErrors: RegisterErrors = {
            name: data.fieldErrors.name?.[0],
            email: data.fieldErrors.email?.[0],
            password: data.fieldErrors.password?.[0],
          };
          setErrors((prev) => ({ ...prev, ...nextFieldErrors }));
        }
        setServerError(
          data.error || "No pudimos completar tu registro. Intenta nuevamente."
        );
        setSubmitting(false);
        return;
      }

      await refresh();
      router.push("/cuenta");
      router.refresh();
    } catch {
      setServerError(
        "Error de conexión al crear tu cuenta. Intenta nuevamente."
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
          <legend className="sr-only">Datos para crear una cuenta nueva</legend>

          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
            >
              Nombre completo
            </label>
            <input
              ref={nameRef}
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name)
                  setErrors((prev) => ({ ...prev, name: undefined }));
                if (serverError) setServerError(null);
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, name: true }));
                setErrors((prev) => ({ ...prev, name: validateName(name) }));
              }}
              aria-invalid={Boolean(touched.name && errors.name)}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              placeholder="Ej. Andrés Salazar"
              className={`min-h-[48px] w-full rounded-xl border bg-[var(--tpd-input)] px-4 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:outline-none ${
                errors.name
                  ? "border-rose-500/70 focus:border-rose-400"
                  : "border-[var(--tpd-border-strong)] focus:border-[var(--brand-accent)]"
              }`}
            />
            {errors.name ? (
              <p
                id="register-name-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-300"
              >
                {errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
            >
              Correo electrónico
            </label>
            <input
              ref={emailRef}
              id="register-email"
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
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
              placeholder="tu@correo.com"
              className={`min-h-[48px] w-full rounded-xl border bg-[var(--tpd-input)] px-4 text-base text-[var(--tpd-text)] placeholder:text-[var(--tpd-text-subtle)] transition-colors focus:outline-none ${
                errors.email
                  ? "border-rose-500/70 focus:border-rose-400"
                  : "border-[var(--tpd-border-strong)] focus:border-[var(--brand-accent)]"
              }`}
            />
            {errors.email ? (
              <p
                id="register-email-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-300"
              >
                {errors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium text-[var(--tpd-text-muted)]"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                ref={passwordRef}
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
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
                  errors.password
                    ? "register-password-error"
                    : "register-password-hint"
                }
                placeholder="Mínimo 8 caracteres"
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
                id="register-password-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-300"
              >
                {errors.password}
              </p>
            ) : (
              <p
                id="register-password-hint"
                className="mt-1.5 text-xs text-[var(--tpd-text-subtle)]"
              >
                Usa al menos 8 caracteres para proteger tu cuenta.
              </p>
            )}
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
              Creando cuenta...
            </>
          ) : (
            <>
              Crear cuenta
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--tpd-text-muted)]">
        ¿Ya tienes una cuenta?{" "}
        <Link
          href="/login"
          className="font-medium text-[var(--tpd-text)] underline underline-offset-4 transition-opacity hover:opacity-80"
        >
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
