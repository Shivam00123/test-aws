"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SERVICES = {
  main: "http://localhost:8001/api",
  user: "http://localhost:8002/api",
  jira: "http://localhost:8000/api",
};

export default function UserPage() {
  const [ownResponse, setOwnResponse] = useState("Loading...");
  const [otherResponse, setOtherResponse] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(SERVICES.user)
      .then((res) => res.json())
      .then((data) => setOwnResponse(JSON.stringify(data, null, 2)))
      .catch((err) => setOwnResponse(`Error: ${err.message}`));
  }, []);

  async function callService(name: "main" | "jira") {
    setLoading(true);
    setOtherResponse(`Calling ${name}...`);
    try {
      const res = await fetch(SERVICES[name]);
      const data = await res.json();
      setOtherResponse(JSON.stringify(data, null, 2));
    } catch (err) {
      setOtherResponse(
        `Error: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/main">Main</Link>
        <Link href="/user">User</Link>
        <Link href="/jira">Jira</Link>
      </nav>

      <div className="card">
        <h1>User Page</h1>
        <p>Response from User service (auto-loaded):</p>
        <div className="response">{ownResponse}</div>
      </div>

      <div className="card">
        <h1>Call other services</h1>
        <p>Use these buttons to talk to Main or Jira.</p>
        <div className="buttons">
          <button disabled={loading} onClick={() => callService("main")}>
            Call Main
          </button>
          <button disabled={loading} onClick={() => callService("jira")}>
            Call Jira
          </button>
        </div>
        {otherResponse && (
          <>
            <p style={{ marginTop: "1rem" }}>Response:</p>
            <div className="response">{otherResponse}</div>
          </>
        )}
      </div>
    </main>
  );
}
