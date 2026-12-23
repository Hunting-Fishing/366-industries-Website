import { NextResponse } from "next/server";
import { getAuthenticatedAdminEmail } from "../../../admin/auth";
import { getSupabaseConfig } from "../../../lib/supabase";

export async function GET(request: Request) {
  const admin = await getAuthenticatedAdminEmail();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const opportunity_id = searchParams.get("opportunity_id");
  if (!opportunity_id) return NextResponse.json([]);

  const config = getSupabaseConfig();
  if (!config) return NextResponse.json([]);

  const res = await fetch(
    `${config.url}/rest/v1/sam_activities?opportunity_id=eq.${opportunity_id}&select=*&order=activity_date.desc`,
    {
      headers: {
        apikey: config.serviceRoleKey || config.anonKey,
        Authorization: `Bearer ${config.serviceRoleKey || config.anonKey}`,
      },
    }
  );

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
  };

  const res = await fetch(`${config.url}/rest/v1/sam_activities`, {
    method: "POST",
    headers: {
      apikey: config.serviceRoleKey || config.anonKey,
      Authorization: `Bearer ${config.serviceRoleKey || config.anonKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: 400 });
  const data = await res.json();
  return NextResponse.json(data[0] || data);
}
