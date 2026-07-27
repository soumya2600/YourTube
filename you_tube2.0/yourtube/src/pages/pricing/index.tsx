import Head from "next/head";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useUser } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
import { toast } from "sonner";
import {
  Check,
  X,
  Crown,
  Zap,
  Star,
  Shield,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Plan metadata (mirrors server PLAN_CONFIG) ───────────────────────────
const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "forever",
    color: "from-gray-400 to-gray-500",
    borderColor: "border-gray-200",
    textColor: "text-gray-600",
    bgLight: "bg-gray-50",
    icon: <Shield className="w-6 h-6" />,
    badge: null,
    downloads: "1 / day",
    features: [
      "1 download per day",
      "Standard video quality (480p)",
      "Ad-supported viewing",
      "Community support",
    ],
    notIncluded: [
      "HD / 4K streaming",
      "Ad-free experience",
      "Priority support",
    ],
  },
  {
    id: "bronze",
    name: "Bronze",
    price: 99,
    period: "month",
    color: "from-amber-600 to-orange-500",
    borderColor: "border-amber-200",
    textColor: "text-amber-700",
    bgLight: "bg-amber-50",
    icon: <Star className="w-6 h-6" />,
    badge: null,
    downloads: "5 / day",
    features: [
      "5 downloads per day",
      "HD video quality (720p)",
      "Fewer ads",
      "Email support",
      "Access to premium content",
    ],
    notIncluded: ["Full HD / 4K streaming", "Ad-free experience"],
  },
  {
    id: "silver",
    name: "Silver",
    price: 199,
    period: "month",
    color: "from-slate-400 to-slate-600",
    borderColor: "border-slate-300",
    textColor: "text-slate-600",
    bgLight: "bg-slate-50",
    icon: <Zap className="w-6 h-6" />,
    badge: "Most Popular",
    downloads: "20 / day",
    features: [
      "20 downloads per day",
      "Full HD quality (1080p)",
      "Ad-free viewing",
      "Priority email support",
      "Access to all premium content",
      "Early access to new features",
    ],
    notIncluded: ["4K Ultra HD streaming"],
  },
  {
    id: "gold",
    name: "Gold",
    price: 399,
    period: "month",
    color: "from-yellow-400 to-amber-500",
    borderColor: "border-yellow-300",
    textColor: "text-yellow-700",
    bgLight: "bg-yellow-50",
    icon: <Crown className="w-6 h-6" />,
    badge: "Best Value",
    downloads: "Unlimited",
    features: [
      "Unlimited downloads",
      "4K Ultra HD quality",
      "Ad-free viewing",
      "24/7 priority support",
      "Access to all premium content",
      "Early access to new features",
      "Exclusive Gold member badge",
    ],
    notIncluded: [],
  },
];

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PricingPage() {
  const { user, refreshUser } = useUser() as any;
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [currentPlan, setCurrentPlan] = useState("free");

  useEffect(() => {
    if (user?.plan) setCurrentPlan(user.plan);
  }, [user]);

  const handleUpgrade = async (planId: string) => {
    if (!user) {
      toast.error("Please sign in to upgrade your plan.");
      return;
    }
    if (planId === "free") return;
    if (planId === currentPlan) {
      toast.info("You are already on this plan.");
      return;
    }

    setLoadingPlan(planId);
    try {
      // Step 1: create Razorpay order
      const orderRes = await axiosInstance.post("/subscription/order", {
        userId: user._id,
        plan: planId,
      });

      const { orderId, amount, currency, key, planName, userName, userEmail } =
        orderRes.data;

      // Step 2: open Razorpay checkout
      const options = {
        key,
        amount,
        currency,
        name: "YourTube",
        description: `${planName} Plan Subscription`,
        order_id: orderId,
        prefill: {
          name: userName,
          email: userEmail,
        },
        theme: { color: "#dc2626" },
        handler: async (response: any) => {
          try {
            // Step 3: verify payment
            const verifyRes = await axiosInstance.post("/subscription/verify", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              userId: user._id,
              plan: planId,
            });

            if (verifyRes.data.success) {
              // Refresh the user in context so the plan badge updates immediately
              await refreshUser();
              setCurrentPlan(planId);
              toast.success(
                `🎉 You're now on the ${planName} plan! Check your email for the invoice.`,
                { duration: 6000 }
              );
              router.push("/pricing?success=1");
            }
          } catch (err: any) {
            toast.error(
              err?.response?.data?.message || "Payment verification failed."
            );
          } finally {
            setLoadingPlan(null);
          }
        },
        modal: {
          ondismiss: () => {
            setLoadingPlan(null);
            toast.info("Payment cancelled.");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not start checkout.");
      setLoadingPlan(null);
    }
  };

  const showSuccess = router.query.success === "1";

  return (
    <>
      <Head>
        <title>Pricing & Plans — YourTube</title>
        <meta
          name="description"
          content="Upgrade your YourTube experience. Choose from Free, Bronze, Silver, and Gold plans and unlock HD streaming, ad-free viewing, and unlimited downloads."
        />
      </Head>

      <main className="flex-1 min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 py-12 px-4">
        {/* Success banner */}
        {showSuccess && (
          <div className="max-w-5xl mx-auto mb-8 animate-in slide-in-from-top-4 duration-500">
            <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-green-800">
                  Payment successful! Your plan has been upgraded.
                </p>
                <p className="text-sm text-green-600">
                  A confirmation invoice has been sent to your email.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Hero */}
        <div className="max-w-5xl mx-auto text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 border border-red-100 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            Upgrade your experience
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight">
            Choose Your Plan
          </h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Unlock HD streaming, ad-free viewing, and unlimited downloads.
            Cancel or upgrade anytime.
          </p>
        </div>

        {/* Plan Cards */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLANS.map((plan) => {
            const isCurrent = plan.id === currentPlan;
            const isPopular = plan.badge === "Most Popular";
            const isBest = plan.badge === "Best Value";
            const isLoading = loadingPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl border-2 bg-white flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl
                  ${isCurrent ? "ring-2 ring-red-500 border-red-300" : plan.borderColor}
                  ${isPopular ? "shadow-lg scale-105" : "shadow-md"}
                `}
              >
                {/* Badge */}
                {plan.badge && (
                  <div
                    className={`absolute top-0 left-0 right-0 text-center text-xs font-bold py-1.5 text-white
                    bg-gradient-to-r ${plan.color}`}
                  >
                    {plan.badge}
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute top-0 left-0 right-0 text-center text-xs font-bold py-1.5 text-white bg-red-500">
                    ✓ Current Plan
                  </div>
                )}

                <div className={`p-6 ${plan.badge || isCurrent ? "pt-10" : ""}`}>
                  {/* Icon + Name */}
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center text-white mb-4`}
                  >
                    {plan.icon}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">
                    {plan.name}
                  </h2>
                  <div className="flex items-end gap-1 mb-1">
                    <span className="text-3xl font-extrabold text-gray-900">
                      ₹{plan.price}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-gray-400 text-sm mb-1">
                        /{plan.period}
                      </span>
                    )}
                    {plan.price === 0 && (
                      <span className="text-gray-400 text-sm mb-1">
                        {plan.period}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs font-medium ${plan.textColor} mb-5`}>
                    {plan.downloads} downloads
                  </p>

                  {/* CTA Button */}
                  {plan.id === "free" ? (
                    <Button
                      className="w-full"
                      variant="outline"
                      disabled={isCurrent}
                    >
                      {isCurrent ? "Current Plan" : "Downgrade to Free"}
                    </Button>
                  ) : (
                    <Button
                      id={`upgrade-${plan.id}-btn`}
                      className={`w-full text-white bg-gradient-to-r ${plan.color} hover:opacity-90 transition-opacity`}
                      disabled={isCurrent || isLoading || !user}
                      onClick={() => handleUpgrade(plan.id)}
                    >
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Processing...
                        </span>
                      ) : isCurrent ? (
                        "Current Plan"
                      ) : (
                        <span className="flex items-center gap-2">
                          Upgrade
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      )}
                    </Button>
                  )}
                </div>

                {/* Features */}
                <div className={`px-6 pb-6 flex-1 flex flex-col`}>
                  <div className="border-t pt-4 space-y-2 flex-1">
                    {plan.features.map((f) => (
                      <div key={f} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{f}</span>
                      </div>
                    ))}
                    {plan.notIncluded.map((f) => (
                      <div key={f} className="flex items-start gap-2 text-sm">
                        <X className="w-4 h-4 text-gray-300 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-400">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sign-in note */}
        {!user && (
          <p className="text-center text-gray-500 text-sm mt-10">
            Please{" "}
            <span className="text-red-600 font-medium cursor-pointer">
              sign in
            </span>{" "}
            to upgrade your plan.
          </p>
        )}

        {/* FAQ / note */}
        <div className="max-w-2xl mx-auto mt-16 text-center">
          <p className="text-gray-400 text-sm">
            Payments are processed securely by Razorpay. All prices are in INR
            and include GST. Your plan is activated immediately after payment and
            a confirmation email with your invoice is sent to your registered
            email address.
          </p>
        </div>
      </main>
    </>
  );
}
