"use client";

import { useEffect, useState } from "react";

type Opportunity = {
  id: string;
  title: string;
  solicitation_number?: string;
  agency?: string;
  naics_code?: string;
  set_aside?: string;
  posted_date?: string;
  response_deadline?: string;
  estimated_value?: number;
  status: string;
  sam_url?: string;
  notes?: string;
  created_at: string;
};

type Activity = {
  id: string;
  opportunity_id: string;
  activity_type: string;
  content: string;
  activity_date: string;
  created_by?: string;
};

const STATUSES = ["new", "interested", "pursuing", "submitted", "won", "lost", "no_bid", "on_hold"];
const ACTIVITY_TYPES = ["note", "email", "message", "proposal", "call", "other"];

export default function ContractsTracker() {
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", solicitation_number: "", agency: "", naics_code: "", response_deadline: "", status: "new", sam_url: "", notes: "" });
  const [activityForm, setActivityForm] = useState({ activity_type: "note", content: "" });

  async function loadOpps() {
    setLoading(true);
    const res = await fetch("/api/contracts/opportunities");
    if (res.ok) setOpps(await res.json());
    setLoading(false);
  }

  async function loadActivities(id: string) {
    const res = await fetch(`/api/contracts/activities?opportunity_id=${id}`);
    if (res.ok) setActivities(await res.json());
  }

  useEffect(() => { loadOpps(); }, []);

  useEffect(() => {
    if (selected) loadActivities(selected.id);
  }, [selected]);

  async function addOpp(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/contracts/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ title: "", solicitation_number: "", agency: "", naics_code: "", response_deadline: "", status: "new", sam_url: "", notes: "" });
      loadOpps();
    }
  }

  async function addActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch("/api/contracts/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...activityForm, opportunity_id: selected.id }),
    });
    if (res.ok) {
      setActivityForm({ activity_type: "note", content: "" });
      loadActivities(selected.id);
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/contracts/opportunities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadOpps();
    if (selected?.id === id) setSelected({ ...selected, status });
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px" }}>
      <div>
        <h2>Opportunities</h2>
        <p style={{ fontSize: "14px", color: "#666" }}>
          Find new ones on <a href="https://sam.gov/search/?index=opp" target="_blank" rel="noreferrer">SAM.gov Search ↗</a>
        </p>
        {loading ? <p>Loading…</p> : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "60vh", overflowY: "auto" }}>
            {opps.map((o) => (
              <div key={o.id} onClick={() => setSelected(o)} style={{
                padding: "12px", border: selected?.id === o.id ? "2px solid #1F4E79" : "1px solid #ddd",
                borderRadius: "8px", cursor: "pointer", background: selected?.id === o.id ? "#f0f7ff" : "#fff"
              }}>
                <strong>{o.title}</strong>
                <div style={{ fontSize: "13px", color: "#555" }}>
                  {o.agency} • {o.solicitation_number || "No number"} • Deadline: {o.response_deadline ? new Date(o.response_deadline).toLocaleDateString() : "—"}
                </div>
                <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} onClick={(e) => e.stopPropagation()} style={{ marginTop: "6px" }}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            ))}
            {opps.length === 0 && <p>No opportunities yet. Add one below or search SAM.gov.</p>}
          </div>
        )}

        <h3 style={{ marginTop: "24px" }}>Add Opportunity</h3>
        <form onSubmit={addOpp} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input placeholder="Solicitation Number" value={form.solicitation_number} onChange={(e) => setForm({ ...form, solicitation_number: e.target.value })} />
          <input placeholder="Agency" value={form.agency} onChange={(e) => setForm({ ...form, agency: e.target.value })} />
          <input placeholder="NAICS" value={form.naics_code} onChange={(e) => setForm({ ...form, naics_code: e.target.value })} />
          <input type="datetime-local" value={form.response_deadline} onChange={(e) => setForm({ ...form, response_deadline: e.target.value })} />
          <input placeholder="SAM.gov URL" value={form.sam_url} onChange={(e) => setForm({ ...form, sam_url: e.target.value })} />
          <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button type="submit">Add Opportunity</button>
        </form>
      </div>

      <div>
        {selected ? (
          <>
            <h2>{selected.title}</h2>
            <p>{selected.agency} • {selected.solicitation_number}</p>
            {selected.sam_url && <a href={selected.sam_url} target="_blank" rel="noreferrer">Open on SAM.gov ↗</a>}
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Deadline:</strong> {selected.response_deadline ? new Date(selected.response_deadline).toLocaleString() : "—"}</p>
            <p>{selected.notes}</p>

            <h3>Activity Log (Emails, Messages, Proposals, Notes)</h3>
            <div style={{ maxHeight: "40vh", overflowY: "auto", marginBottom: "16px" }}>
              {activities.map((a) => (
                <div key={a.id} style={{ padding: "8px", borderBottom: "1px solid #eee", fontSize: "14px" }}>
                  <strong>{a.activity_type}</strong> • {new Date(a.activity_date).toLocaleString()}<br />
                  {a.content}
                </div>
              ))}
              {activities.length === 0 && <p>No activity yet.</p>}
            </div>

            <form onSubmit={addActivity} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <select value={activityForm.activity_type} onChange={(e) => setActivityForm({ ...activityForm, activity_type: e.target.value })}>
                {ACTIVITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <textarea required placeholder="What happened? (email summary, proposal note, message, etc.)" value={activityForm.content} onChange={(e) => setActivityForm({ ...activityForm, content: e.target.value })} />
              <button type="submit">Add Activity</button>
            </form>
          </>
        ) : (
          <p>Select an opportunity to view details and log emails, messages, proposals, and notes.</p>
        )}
      </div>
    </div>
  );
}
