import clsx from "clsx";
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { recruitmentApi } from "../api/recruitmentApi";
import { useAuth } from "../context/AuthContext";

const initialLoginForm = {
  username: "",
  password: "",
};

const initialRegisterForm = {
  name: "",
  username: "",
  password: "",
};

const initialForgotForm = {
  username: "",
  newPassword: "",
};

function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("signin");
  const [loginForm, setLoginForm] = useState(initialLoginForm);
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [forgotForm, setForgotForm] = useState(initialForgotForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((current) => ({ ...current, [name]: value }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm((current) => ({ ...current, [name]: value }));
  };

  const handleForgotChange = (event) => {
    const { name, value } = event.target;
    setForgotForm((current) => ({ ...current, [name]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await login(loginForm.username.trim(), loginForm.password);
      const redirectPath = location.state?.from || "/";
      navigate(redirectPath, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Login failed. Check credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await recruitmentApi.register({
        username: registerForm.username.trim(),
        password: registerForm.password,
        name: registerForm.name.trim(),
      });
      setRegisterForm(initialRegisterForm);
      setSuccess(response.message || "Account created. Please sign in.");
      setMode("signin");
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await recruitmentApi.forgotPassword({
        username: forgotForm.username.trim(),
        new_password: forgotForm.newPassword,
      });
      setForgotForm(initialForgotForm);
      setSuccess(response.message || "Password updated. Please sign in.");
      setMode("signin");
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Unable to reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel w-full max-w-md p-8">
        <div className="mb-6">
          <p className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            AI-Based-Recruitment-System
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Account access for AI-Based-Recruitment-System.
          </p>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            className={clsx(
              "rounded-lg px-2 py-2 text-xs font-semibold transition",
              mode === "signin"
                ? "bg-brand-500 text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
            )}
            onClick={() => switchMode("signin")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={clsx(
              "rounded-lg px-2 py-2 text-xs font-semibold transition",
              mode === "register"
                ? "bg-brand-500 text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
            )}
            onClick={() => switchMode("register")}
          >
            Create Account
          </button>
          <button
            type="button"
            className={clsx(
              "rounded-lg px-2 py-2 text-xs font-semibold transition",
              mode === "forgot"
                ? "bg-brand-500 text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
            )}
            onClick={() => switchMode("forgot")}
          >
            Forgot
          </button>
        </div>

        {mode === "signin" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Username</label>
              <input
                className="field"
                name="username"
                value={loginForm.username}
                onChange={handleLoginChange}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Password</label>
              <input
                className="field"
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                autoComplete="current-password"
                required
              />
            </div>
            <button className="primary-btn w-full" type="submit" disabled={submitting}>
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        ) : null}

        {mode === "register" ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Full name</label>
              <input
                className="field"
                name="name"
                value={registerForm.name}
                onChange={handleRegisterChange}
                autoComplete="name"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Username</label>
              <input
                className="field"
                name="username"
                value={registerForm.username}
                onChange={handleRegisterChange}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Password</label>
              <input
                className="field"
                type="password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                autoComplete="new-password"
                required
              />
            </div>
            <button className="primary-btn w-full" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create Account"}
            </button>
          </form>
        ) : null}

        {mode === "forgot" ? (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Username</label>
              <input
                className="field"
                name="username"
                value={forgotForm.username}
                onChange={handleForgotChange}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">New password</label>
              <input
                className="field"
                type="password"
                name="newPassword"
                value={forgotForm.newPassword}
                onChange={handleForgotChange}
                autoComplete="new-password"
                required
              />
            </div>
            <button className="primary-btn w-full" type="submit" disabled={submitting}>
              {submitting ? "Updating..." : "Reset Password"}
            </button>
          </form>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-2 text-sm text-rose-300">
            {error}
          </p>
        ) : null}
        {success ? (
          <p className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2 text-sm text-emerald-300">
            {success}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default LoginPage;
