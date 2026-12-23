import { NextResponse } from "next/server";
import { getAuthenticatedAdminEmail } from "../../../../admin/auth";
import { getSupabaseConfig } from "../../../../lib/supabase";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = await getAuthenticatedAdminEmail();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const config = getSupabaseConfig();
  if (!config) return NextResponse.json({ error: "No database" }, { status: 500 });

  const res = await fetch(`${config.url}/rest/v1/sam_opportunities?id=eq.${params.id}`, {
    method: "PATCH",
    headers: {
      apikey: config.serviceRoleKey || config.anonKey,
      Authorization: `Bearer ${config.serviceRoleKey || config.anonKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({ ...body, updated_at: new Date().toISOString() }),
  });

  if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: 400 });
  return NextResponse.json(await res.json());
}
