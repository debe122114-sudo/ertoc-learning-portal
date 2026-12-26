import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const pool = getPool();
  if (!pool) return NextResponse.json({ error: "Database is not configured yet." }, { status: 503 });

  try {
    const result = await pool.query(
      `select c.id, c.slug, c.title, c.summary, c.level, c.estimated_minutes, c.delivery_mode
       from courses c
       where c.status = 'published'
       order by c.title asc
       limit 100`,
    );
    return NextResponse.json({ data: result.rows });
  } catch {
    return NextResponse.json({ error: "Unable to load courses." }, { status: 503 });
  }
}
