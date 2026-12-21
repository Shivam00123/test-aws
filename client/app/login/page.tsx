"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import OtpInput from "../components/otp-input";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otp, setOtp] = useState("");

  function handleLogin(event: FormEvent) {
    event.preventDefault();
    setStep("otp");
  }

  function handleVerify(event: FormEvent) {
    event.preventDefault();
  }

  // async function handleGoogle() {}

  return (
    <main className="container">
      <div className="card">
        <h1>Login</h1>
        {step === "form" ? (
          <form className="form" onSubmit={handleLogin}>
            <p>Sign in with your email and password.</p>
            <label>
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
              />
            </label>
            <button type="submit">Continue</button>
          </form>
        ) : (
          <form className="form" onSubmit={handleVerify}>
            <p>Enter the 6-digit code sent to {email}.</p>
            <OtpInput value={otp} onChange={setOtp} />
            <div className="buttons">
              <button type="submit" disabled={otp.length !== 6}>
                Verify
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setOtp("");
                  setStep("form");
                }}
              >
                Back
              </button>
            </div>
          </form>
        )}
        <a href="/api/users/auth/google">Sign in with Google</a>
        <p className="auth-switch">
          New here? <Link href="/register">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
