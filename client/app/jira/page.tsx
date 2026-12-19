"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SERVICES = {
  main: "http://localhost:8001/api",
  user: "http://localhost:8002/api",
  jira: "http://localhost:8000/api",
};

export default function JiraPage() {
  const [ownResponse, setOwnResponse] = useState("Loading...");
  const [otherResponse, setOtherResponse] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(SERVICES.jira)
      .then((res) => res.json())
      .then((data) => setOwnResponse(JSON.stringify(data, null, 2)))
      .catch((err) => setOwnResponse(`Error: ${err.message}`));
  }, []);

  async function callService(name: "main" | "user") {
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
        <h1>Jira Page</h1>
        <p>Response from Jira service (auto-loaded):</p>
        <div className="response">{ownResponse}</div>
      </div>

      <div className="card">
        <h1>Call other services</h1>
        <p>Use these buttons to talk to Main or User.</p>
        <div className="buttons">
          <button disabled={loading} onClick={() => callService("main")}>
            Call Main
          </button>
          <button disabled={loading} onClick={() => callService("user")}>
            Call User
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
