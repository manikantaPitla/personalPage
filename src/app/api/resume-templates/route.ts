import { NextResponse } from "next/server";
import { db } from "@/db";
import { resumeTemplates } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const templates = await db
      .select()
      .from(resumeTemplates)
      .where(eq(resumeTemplates.isPublished, true))
      .orderBy(asc(resumeTemplates.sortOrder));

    return NextResponse.json(templates);
  } catch {
    return NextResponse.json({ error: "Failed to load templates" }, { status: 500 });
  }
}
