import { NextResponse } from "next/server";
import { getAuthenticatedAdminEmail } from "../../../admin/auth";
import { getSupabaseConfig } from "../../../lib/supabase";

export async function GET() {
  const admin = await getAuthenticatedAdminEmail();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const config = getSupabaseConfig();
  if (!config) return NextResponse.json([]);

  const res = await fetch(`${config.url}/rest/v1/sam_opportunities?select=*&order=created_at.desc`, {
    headers: {
      apikey: config.serviceRoleKey || config.anonKey,
      Authorization: `Bearer ${config.serviceRoleKey || config.anonKey}`,
    },
  });

  if (!res.ok) return NextResponse.json([]);
  return NextResponse.json(await res.json());
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdminEmail();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const config = getSupabaseConfig();
  if (!config) return NextResponse.json({ error: "No database" }, { status: 500 });

  const payload = {
    ...body,
    created_by: admin,
    response_deadline: body.response_deadline || null,
  };

  const res = await fetch(`${config.url}/rest/v1/sam_opportunities`, {
    method: "POST",
    headers: {
      apikey: config.serviceRoleKey || config.anonKey,
      Authorization: `Bearer ${config.serviceRoleKey || config.anonKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    return NextResponse.json({ error: err }, { status: 400 });
  }
  const data = await res.json();
  return NextResponse.json(data[0] || data);
}
