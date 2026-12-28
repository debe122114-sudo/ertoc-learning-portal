import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const pool = getPool();
  if (!pool) return NextResponse.json({ error: "Database is not configured yet." }, { status: 503 });

  try {
    const result = await pool.query(
      `select p.id, p.slug, p.title, p.summary, p.category, p.updated_at
       from study_publications p
       where p.status = 'published'
       order by p.title asc
       limit 100`,
    );
    return NextResponse.json({ data: result.rows });
  } catch {
    return NextResponse.json({ error: "Unable to load publications." }, { status: 503 });
  }
}
