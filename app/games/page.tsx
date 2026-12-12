import { Shell } from "../components";

export const metadata = { title: "Game Division", description: "Our game division is in development." };

export default function DevelopmentPage() {
  return <Shell>
    <section className="section">
      <div className="section-label">In development</div>
      <h1>Game Division</h1>
      <p>Our game division is in development.</p>
    </section>
  </Shell>;
}
