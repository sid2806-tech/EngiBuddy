import { NextResponse } from "next/server";
import crypto from "crypto";
import Razorpay from "razorpay";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { verifyPaymentSchema } from "@/lib/validation";
import { parseJsonBody } from "@/lib/http-security";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-log";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "payment_verify",
    identifier: user.id,
    limit: 15,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return NextResponse.json(
      { error: "Online payment verification is currently unavailable." },
      { status: 503 }
    );
  }

  const parsedBody = await parseJsonBody(req, 8 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = verifyPaymentSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Missing or malformed verification fields" },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(razorpay_signature.toLowerCase());
    const expBuf = Buffer.from(expectedSignature.toLowerCase());
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      logSecurityEvent({
        type: "invalid_signature",
        ip: getClientIp(req),
        userId: user.id,
        path: "/api/payments/verify",
        detail: `Invalid Razorpay signature for order=${razorpay_order_id}`,
      });
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    const db = readDb();
    const payment = db.payments.find(
      (p) => p.razorpayOrderId === razorpay_order_id && p.userId === user.id
    );
    if (!payment) {
      return NextResponse.json({ error: "Order record not found" }, { status: 404 });
    }

    // Idempotency / replay protection: prevent double fulfillment of same order or payment ID
    if (payment.status === "paid") {
      logSecurityEvent({
        type: "payment_replay_blocked",
        ip: getClientIp(req),
        userId: user.id,
        path: "/api/payments/verify",
        detail: `Blocked replay verification for paid order=${razorpay_order_id}`,
      });
      const existingCert =
        payment.purpose === "certificate" && payment.referenceId
          ? db.certificates.find(
              (c) => c.userId === user.id && c.courseId === payment.referenceId
            ) || null
          : null;
      return NextResponse.json({
        verified: true,
        alreadyProcessed: true,
        payment,
        certificate: existingCert,
      });
    }

    if (
      db.payments.some(
        (p) => p.razorpayPaymentId === razorpay_payment_id && p.id !== payment.id
      )
    ) {
      logSecurityEvent({
        type: "payment_replay_blocked",
        ip: getClientIp(req),
        userId: user.id,
        path: "/api/payments/verify",
        detail: `Duplicate razorpay_payment_id=${razorpay_payment_id}`,
      });
      return NextResponse.json({ error: "Payment ID already redeemed" }, { status: 409 });
    }

    // Server-side verification against Razorpay API when keyId is configured (skipped only if test mocks skip remote)
    if (keyId && process.env.NODE_ENV === "production") {
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const rzpPayment = await razorpay.payments.fetch(razorpay_payment_id);
      if (
        rzpPayment.order_id !== razorpay_order_id ||
        rzpPayment.currency !== "INR" ||
        Number(rzpPayment.amount) !== payment.amountInr * 100 ||
        (rzpPayment.status !== "captured" && rzpPayment.status !== "authorized")
      ) {
        return NextResponse.json({ error: "Payment amount or status mismatch" }, { status: 400 });
      }
    }

    payment.status = "paid";
    payment.razorpayPaymentId = razorpay_payment_id;

    let certificate = null;
    if (payment.purpose === "certificate" && payment.referenceId) {
      const existingCert = db.certificates.find(
        (c) => c.userId === user.id && c.courseId === payment.referenceId
      );
      if (existingCert) {
        certificate = existingCert;
      } else {
        const course = db.courses.find((c) => c.id === payment.referenceId);
        if (course) {
          const certId = `EB-CERT-2026-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
          certificate = {
            id: certId,
            userId: user.id,
            studentName: user.name,
            courseId: course.id,
            courseTitle: course.title,
            courseLevel: course.level,
            issuedAt: new Date().toISOString(),
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            amountInr: payment.amountInr,
          };
          db.certificates.unshift(certificate);
        }
      }
    } else if (
      payment.purpose === "subscription_monthly" ||
      payment.purpose === "subscription_yearly"
    ) {
      const dbUser = db.users.find((u) => u.id === user.id);
      if (dbUser) {
        const days = payment.purpose === "subscription_yearly" ? 365 : 30;
        const now = Date.now();
        const base =
          dbUser.subscriptionExpiresAt &&
          new Date(dbUser.subscriptionExpiresAt).getTime() > now
            ? new Date(dbUser.subscriptionExpiresAt).getTime()
            : now;
        dbUser.subscriptionTier =
          payment.purpose === "subscription_yearly" ? "yearly" : "monthly";
        dbUser.subscriptionExpiresAt = new Date(
          base + days * 24 * 60 * 60 * 1000
        ).toISOString();
      }
    }

    writeDb(db);
    return NextResponse.json({ verified: true, payment, certificate });
  } catch (err) {
    console.error("Payment verification error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
