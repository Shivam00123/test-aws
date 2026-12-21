"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import OtpInput from "../components/otp-input";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otp, setOtp] = useState("");

  function handleRegister(event: FormEvent) {
    event.preventDefault();
    setStep("otp");
  }

  function handleVerify(event: FormEvent) {
    event.preventDefault();
  }

  async function handleGoogle() {}

  return (
    <main className="container">
      <div className="card">
        <h1>Register</h1>
        {step === "form" ? (
          <form className="form" onSubmit={handleRegister}>
            <p>Create an account. We will ask for a 6-digit code next.</p>
            <label>
              Name
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
            </label>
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
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
              />
            </label>
            <button type="button" className="secondary" onClick={handleGoogle}>
              Sign up with Google
            </button>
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
        <p className="auth-switch">
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}
