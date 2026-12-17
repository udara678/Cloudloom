import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const reviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().trim().min(2, "Enter your name").max(60),
  rating: z.number().int().min(1).max(5),
  fitFeedback: z.enum(["RUNS_SMALL", "TRUE_TO_SIZE", "RUNS_LARGE"]),
  title: z.string().trim().min(3, "Add a short review headline").max(100),
  body: z.string().trim().min(10, "Please share at least 10 characters").max(1000),
});

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review input." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const user = await getCurrentUser();
    let verifiedPurchase = false;

    if (user) {
      const priorOrder = await prisma.orderItem.findFirst({
        where: {
          order: { userId: user.id, paymentStatus: "PAID" },
          variant: { productId: product.id },
        },
        select: { id: true },
      });
      verifiedPurchase = Boolean(priorOrder);
    }

    const created = await prisma.review.create({
      data: {
        productId: product.id,
        userId: user?.id ?? null,
        authorName: parsed.data.authorName,
        rating: parsed.data.rating,
        fitFeedback: parsed.data.fitFeedback,
        title: parsed.data.title,
        body: parsed.data.body,
        verifiedPurchase,
      },
    });

    return NextResponse.json(
      {
        review: {
          id: created.id,
          authorName: created.authorName,
          rating: created.rating,
          fitFeedback: created.fitFeedback,
          title: created.title,
          body: created.body,
          verifiedPurchase: created.verifiedPurchase,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[CREATE_REVIEW_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to submit review right now." },
      { status: 500 }
    );
  }
}
