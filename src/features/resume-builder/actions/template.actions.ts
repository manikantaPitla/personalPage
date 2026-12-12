"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { resumeTemplates } from "@/db/schema";
import { getSession } from "@/features/auth/lib/jwt";
import { resumeTemplateSchema } from "../schemas";
import type { ResumeTemplate } from "../types";

async function requireAdminSession() {
    const session = await getSession();
    if (!session) throw new Error("Unauthorized: Active admin session required.");
    return session;
}

export async function getResumeTemplates(): Promise<ResumeTemplate[]> {
    await requireAdminSession();
    const rows = await db.select().from(resumeTemplates).orderBy(resumeTemplates.sortOrder);
    return rows.map((row) => ({
        ...row,
        layout: row.layout === "two-column" ? "two-column" : "single-column",
    }));
}

export async function createResumeTemplate(raw: unknown) {
    await requireAdminSession();
    const data = resumeTemplateSchema.parse(raw);
    const [created] = await db.insert(resumeTemplates).values(data).returning();
    revalidatePath("/cms/templates");
    revalidatePath("/resume-builder");
    return { success: true, id: created.id };
}

export async function updateResumeTemplate(id: number, raw: unknown) {
    await requireAdminSession();
    const data = resumeTemplateSchema.parse(raw);
    await db
        .update(resumeTemplates)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(resumeTemplates.id, id));
    revalidatePath("/cms/templates");
    revalidatePath("/resume-builder");
    return { success: true };
}

export async function deleteResumeTemplate(id: number) {
    await requireAdminSession();
    await db.delete(resumeTemplates).where(eq(resumeTemplates.id, id));
    revalidatePath("/cms/templates");
    revalidatePath("/resume-builder");
    return { success: true };
}
