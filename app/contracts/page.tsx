import Link from "next/link";
import { getAuthenticatedAdminEmail } from "../admin/auth";
import ContractsTracker from "./contracts-tracker";

export const metadata = {
  title: "SAM.gov Contracts Tracker | 366 Industries",
  robots: { index: false, follow: false },
};

export default async function ContractsPage() {
  const adminEmail = await getAuthenticatedAdminEmail();

  if (!adminEmail) {
    return (
      <main className="admin-shell">
        <section className="admin-login-card">
          <Link className="brand" href="/" aria-label="Return to 366 Industries">
            <span>366</span> INDUSTRIES
          </Link>
          <h1>Contracts Tracker</h1>
          <p>Please sign in to the admin portal to access the SAM.gov opportunity tracker.</p>
          <Link href="/admin" className="admin-back">
            ← Go to Admin Login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-dashboard" style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <Link className="brand" href="/">
            <span>366</span> INDUSTRIES • CONTRACTS
          </Link>
          <h1 style={{ margin: "8px 0 0" }}>SAM.gov Opportunity Tracker</h1>
          <p style={{ color: "#666", margin: "4px 0 0" }}>
            Track opportunities, proposals, emails, messages, and deadlines. Inspired by SAMstream.
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <span className="utility-pill highlight">Signed in: {adminEmail}</span>
          <Link href="/admin">Admin Dashboard</Link>
          <form action="/api/admin/logout" method="post">
            <button type="submit">Sign out</button>
          </form>
        </div>
      </header>
      <ContractsTracker />
    </main>
  );
}
