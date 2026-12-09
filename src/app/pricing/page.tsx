"use client";

import React, { useState } from "react";
import { CheckCircle2, Crown } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function PricingPage() {
  const { user, refreshUser, toast } = useApp();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const startSubscription = async (plan: "subscription_monthly" | "subscription_yearly") => {
    if (!user) {
      toast("Please sign in first to upgrade.", "info");
      return;
    }
    setLoadingPlan(plan);
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purpose: plan }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Unable to initiate Razorpay");
      }

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.onload = () => resolve();
          s.onerror = () => reject(new Error("Razorpay SDK load failed"));
          document.body.appendChild(s);
        });
      }

      const rzp = new window.Razorpay!({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "EngiBuddy Pro",
        description: plan === "subscription_yearly" ? "Yearly Pro Plan" : "Monthly Pro Plan",
        order_id: orderData.orderId,
        prefill: { name: user.name, email: user.email },
        handler: async (resp: Record<string, string>) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            await refreshUser();
            toast("Welcome to EngiBuddy Pro!", "success");
          } else {
            toast(verifyData.error || "Verification failed", "error");
          }
        },
      });
      rzp.open();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Payment error", "error");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
            <Crown className="h-3.5 w-3.5" /> Freemium Student Pricing
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            Start Free. Upgrade Only When You Need Pro Power.
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Built to stay affordable for every SPPU student. Payments processed securely via Razorpay.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Free Tier */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="text-lg font-extrabold">Free Starter</h2>
              <p className="mt-2 text-3xl font-extrabold">₹0</p>
              <p className="text-xs text-slate-500">Forever free core study tools</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {[
                  "Basic Study Material & PYQs",
                  "SPPU Syllabus Explorer",
                  "SGPA, CGPA & Attendance Calculators",
                  "Free Video Skill Courses",
                  "Community Discussions",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 rounded-xl bg-slate-100 py-2.5 text-center text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {user?.subscriptionTier === "free" || !user ? "Current Plan" : "Included"}
            </div>
          </div>

          {/* Monthly Pro */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-blue-600 bg-white p-6 shadow-lg shadow-blue-600/10 dark:bg-slate-900">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-blue-600">Pro Monthly</h2>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                  Popular
                </span>
              </div>
              <p className="mt-2 text-3xl font-extrabold">
                ₹59 <span className="text-sm font-medium text-slate-500">/ month</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {[
                  "Ad-free learning experience",
                  "Advanced EngiBuddy AI Assistant",
                  "Premium solved study packs",
                  "Full timed mock test series",
                  "Personalized exam revision plans",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => startSubscription("subscription_monthly")}
              disabled={loadingPlan === "subscription_monthly"}
              className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-700"
            >
              <Crown className="h-4 w-4" />
              {loadingPlan === "subscription_monthly" ? "Connecting Razorpay..." : "Upgrade ₹59/mo"}
            </button>
          </div>

          {/* Yearly Pro */}
          <div className="flex flex-col justify-between rounded-3xl border border-orange-300 bg-gradient-to-b from-orange-50/60 to-white p-6 dark:border-orange-900/60 dark:from-orange-950/20 dark:to-slate-900">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-orange-600">Pro Yearly</h2>
                <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Save 30%
                </span>
              </div>
              <p className="mt-2 text-3xl font-extrabold">
                ₹499 <span className="text-sm font-medium text-slate-500">/ year</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {[
                  "All Pro Monthly features for 12 months",
                  "Covers both odd & even semesters",
                  "Placement & DSA full prep packs",
                  "Priority doubt & material requests",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-orange-500" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => startSubscription("subscription_yearly")}
              disabled={loadingPlan === "subscription_yearly"}
              className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-3 text-xs font-bold text-white hover:bg-orange-600"
            >
              <Crown className="h-4 w-4" />
              {loadingPlan === "subscription_yearly" ? "Connecting Razorpay..." : "Upgrade ₹499/yr"}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
