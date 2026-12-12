import { NextResponse } from "next/server";
import { emailService } from "@/services/email.service";
import { z } from "zod";

const contactSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
    email: z.string().trim().email("Please provide a valid email address"),
    message: z.string().trim().min(1, "Message cannot be empty").max(5000, "Message is too long"),
    botcheck: z.boolean().optional(),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parseResult = contactSchema.safeParse(body);

        if (!parseResult.success) {
            const errorMessage = parseResult.error.issues[0]?.message || "Invalid input.";
            return NextResponse.json({ error: errorMessage }, { status: 400 });
        }

        const { name, email, message, botcheck } = parseResult.data;

        const result = await emailService.sendContactMessage({
            name,
            email,
            message,
            botcheck,
        });

        if (result.success) {
            return NextResponse.json({ ok: true, message: result.message });
        } else {
            return NextResponse.json({ error: result.message }, { status: 500 });
        }
    } catch (error) {
        console.error("[Contact API] Exception:", error);
        return NextResponse.json({ error: "An unexpected error occurred. Please try again later." }, { status: 500 });
    }
}
