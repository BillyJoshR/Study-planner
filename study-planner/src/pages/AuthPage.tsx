import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { friendlyAuthError, validateAuth } from "../utils/validation";
import type { AuthErrors } from "../utils/validation";
import FormField from "../components/FormField";
import Alert from "../components/Alert";

// One page component used for both /login and /register
export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/tasks";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const clearError = (key: keyof AuthErrors) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    const found = validateAuth({ name, email, password }, isRegister);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      if (isRegister) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setFormError(friendlyAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container section narrow">
      <h1>{isRegister ? "Create your account" : "Log in"}</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {formError && <Alert type="error">{formError}</Alert>}

        {isRegister && (
          <FormField id="name" label="Name" error={errors.name}>
            <input
              id="name"
              value={name}
              autoComplete="name"
              onChange={(e) => { setName(e.target.value); clearError("name"); }}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
          </FormField>
        )}
        <FormField id="email" label="Email" error={errors.email}>
          <input
            id="email"
            type="email"
            value={email}
            autoComplete="email"
            onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
        </FormField>
        <FormField id="password" label="Password" error={errors.password}>
          <input
            id="password"
            type="password"
            value={password}
            autoComplete={isRegister ? "new-password" : "current-password"}
            onChange={(e) => { setPassword(e.target.value); clearError("password"); }}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
        </FormField>

        <div className="actions">
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Please wait…" : isRegister ? "Create account" : "Log in"}
          </button>
        </div>
      </form>

      <p className="form-foot">
        {isRegister ? "Already have an account? " : "New to StudyPlanner? "}
        <Link to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Log in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
