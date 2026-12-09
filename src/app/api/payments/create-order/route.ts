import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { SUBSCRIPTION_PLANS } from "@/lib/constants";
import { createOrderSchema } from "@/lib/validation";
import { parseJsonBody } from "@/lib/http-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to proceed with checkout." }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "payment_create_order",
    identifier: user.id,
    limit: 10,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json(
      {
        error: "Online payment checkout is currently unavailable.",
        configurationRequired: true,
      },
      { status: 503 }
    );
  }

  const parsedBody = await parseJsonBody(req, 8 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = createOrderSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment request" },
        { status: 400 }
      );
    }

    const { purpose, courseId } = parsed.data;
    const db = readDb();
    let amountInr = 0;

    if (purpose === "certificate") {
      if (!courseId) {
        return NextResponse.json({ error: "courseId is required" }, { status: 400 });
      }
      const course = db.courses.find((c) => c.id === courseId);
      if (!course) {
        return NextResponse.json({ error: "Course not found" }, { status: 404 });
      }

      const alreadyIssued = db.certificates.some(
        (c) => c.userId === user.id && c.courseId === course.id
      );
      if (alreadyIssued) {
        return NextResponse.json(
          { error: "Certificate has already been issued for this course." },
          { status: 409 }
        );
      }

      const prog = db.courseProgress.find(
        (p) => p.userId === user.id && p.courseId === course.id
      );
      const allLessons =
        prog && course.lessons.every((l) => prog.completedLessons.includes(l.id));
      const allProjects =
        prog && course.projects.every((pr) => prog.completedProjects.includes(pr.id));

      if (!allLessons || !allProjects || !prog?.quizPassed) {
        return NextResponse.json(
          { error: "Complete all video lessons, practical projects, and pass the final quiz before purchasing a certificate." },
          { status: 400 }
        );
      }
      amountInr = course.certificatePriceInr;
    } else if (purpose === "subscription_monthly") {
      amountInr = SUBSCRIPTION_PLANS.monthly.priceInr;
    } else {
      amountInr = SUBSCRIPTION_PLANS.yearly.priceInr;
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: amountInr * 100, // paise, derived strictly on server
      currency: "INR",
      receipt: `eb_${Date.now()}`,
      notes: {
        userId: user.id,
        purpose,
        courseId: courseId || "",
      },
    });

    db.payments.unshift({
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      purpose,
      referenceId: courseId,
      amountInr,
      razorpayOrderId: order.id,
      status: "created",
      createdAt: new Date().toISOString(),
    });
    writeDb(db);

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (err) {
    console.error("Razorpay order creation error:", err);
    return NextResponse.json({ error: "Failed to create payment order" }, { status: 500 });
  }
}
