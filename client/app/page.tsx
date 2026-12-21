import Link from "next/link";

export default function Home() {
  return (
    <main className="container">
      <div className="card">
        <h1>Microservices Demo</h1>
        <p>
          Pick a page. Each one talks to its own service and can call the
          others.
        </p>
      </div>

      <div className="home-links">
        <Link href="/main">Main page → calls Main service (port 8001)</Link>
        <Link href="/user">User page → calls User service (port 8002)</Link>
        <Link href="/jira">Jira page → calls Jira service (port 8000)</Link>
        <Link href="/login">Login</Link>
        <Link href="/register">Register</Link>
      </div>
    </main>
  );
}
