import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const subscribeSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  market: z.enum(["GLOBAL", "LK"]).default("GLOBAL"),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit({
    key: `newsletter:${getClientIp(request)}`,
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many subscription requests. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email" },
        { status: 400 }
      );
    }

    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email: parsed.data.email },
    });

    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        message: "You're already on the CLOUDLOOM Drop list.",
      });
    }

    await prisma.newsletterSubscriber.create({
      data: {
        email: parsed.data.email,
        market: parsed.data.market,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        alreadySubscribed: false,
        message: "Welcome to CLOUDLOOM. Use code CLOUD15 for 15% off Drop 01.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[NEWSLETTER_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to subscribe right now. Please try again." },
      { status: 500 }
    );
  }
}
