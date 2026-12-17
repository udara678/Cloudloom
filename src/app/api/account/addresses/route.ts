import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default("Home"),
  fullName: z.string().trim().min(2).max(100),
  line1: z.string().trim().min(4).max(160),
  line2: z.string().trim().max(120).optional().nullable(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().max(80).optional().nullable(),
  postalCode: z.string().trim().min(3).max(20),
  country: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(7).max(25),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid address fields." },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      if (parsed.data.isDefault) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: {
          userId: user.id,
          label: parsed.data.label,
          fullName: parsed.data.fullName,
          line1: parsed.data.line1,
          line2: parsed.data.line2 || null,
          city: parsed.data.city,
          state: parsed.data.state || null,
          postalCode: parsed.data.postalCode,
          country: parsed.data.country,
          phone: parsed.data.phone,
          isDefault: parsed.data.isDefault,
        },
      });
    });

    return NextResponse.json({ address: created }, { status: 201 });
  } catch (error) {
    console.error("[ADDRESS_CREATE_ERROR]", error);
    return NextResponse.json({ error: "Unable to save address." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Address ID required." }, { status: 400 });
  }

  await prisma.address.deleteMany({
    where: { id, userId: user.id },
  });
  return NextResponse.json({ ok: true });
}
