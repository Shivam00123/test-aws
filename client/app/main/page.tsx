"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const SERVICES = {
  main: "/api/main/",
  user: "/api/users/",
  jira: "/api/jira/",
};

export default function MainPage() {
  const router = useRouter();
  const [ownResponse, setOwnResponse] = useState("Loading...");
  const [otherResponse, setOtherResponse] = useState("");
  const [loading, setLoading] = useState(false);

  console.log("main");

  useEffect(() => {
    fetch(SERVICES.main)
      .then((res) => res.json())
      .then((data) => setOwnResponse(JSON.stringify(data, null, 2)))
      .catch((err) => setOwnResponse(`Error: ${err.message}`));
  }, []);

  async function callService(name: "user" | "jira") {
    console.log({ name });
    setLoading(true);
    setOtherResponse(`Calling ${name}...`);
    try {
      const res = await fetch(SERVICES[name]);
      const data = await res.json();
      setOtherResponse(JSON.stringify(data, null, 2));
    } catch (err) {
      console.log({ err });
      setOtherResponse(
        `Error: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/users/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/login");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="container">
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/main">Main</Link>
        <Link href="/user">User</Link>
        <Link href="/jira">Jira</Link>

        <button onClick={handleLogout}>Log Out</button>
      </nav>

      <div className="card">
        <h1>Main Page</h1>
        <p>Response from Main service (auto-loaded):</p>
        <div className="response">{ownResponse}</div>
      </div>

      <div className="card">
        <h1>Call other services</h1>
        <p>Use these buttons to talk to User or Jira.</p>
        <div className="buttons">
          <button disabled={loading} onClick={() => callService("user")}>
            Call User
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
