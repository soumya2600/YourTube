import Razorpay from "razorpay";
import crypto from "crypto";
import nodemailer from "nodemailer";
import users from "../Modals/Auth.js";
import transaction from "../Modals/transaction.js";

// ─── Plan Configuration ────────────────────────────────────────────────────
export const PLAN_CONFIG = {
  free: {
    name: "Free",
    price: 0,
    priceInPaise: 0,
    color: "#6b7280",
    badge: "Free",
    downloads: 1,
    features: [
      "1 download per day",
      "Standard video quality (480p)",
      "Ad-supported",
      "Community support",
    ],
    notIncluded: ["HD / 4K streaming", "Ad-free experience", "Priority support"],
  },
  bronze: {
    name: "Bronze",
    price: 99,
    priceInPaise: 9900,
    color: "#cd7f32",
    badge: "🥉 Bronze",
    downloads: 5,
    features: [
      "5 downloads per day",
      "HD video quality (720p)",
      "Fewer ads",
      "Email support",
      "Access to premium content",
    ],
    notIncluded: ["Full HD / 4K streaming", "Ad-free experience"],
  },
  silver: {
    name: "Silver",
    price: 199,
    priceInPaise: 19900,
    color: "#94a3b8",
    badge: "🥈 Silver",
    popular: true,
    downloads: 20,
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
  gold: {
    name: "Gold",
    price: 399,
    priceInPaise: 39900,
    color: "#f59e0b",
    badge: "🥇 Gold",
    downloads: null, // unlimited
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
};

// ─── Razorpay Instance ─────────────────────────────────────────────────────
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ─── Nodemailer Transporter ────────────────────────────────────────────────
const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ─── Email Invoice Template ────────────────────────────────────────────────
const buildInvoiceEmail = (user, plan, txn) => {
  const planInfo = PLAN_CONFIG[plan];
  const paidDate = new Date(txn.paidAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const featureRows = planInfo.features
    .map(
      (f) => `<tr><td style="padding:6px 0;color:#374151;">✅ ${f}</td></tr>`
    )
    .join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="font-family:'Segoe UI',Arial,sans-serif;background:#f9fafb;margin:0;padding:0;">
  <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <!-- Header -->
    <div style="background:#dc2626;padding:28px 32px;text-align:center;">
      <span style="font-size:28px;font-weight:700;color:#fff;letter-spacing:-0.5px;">▶ YourTube</span>
      <p style="color:#fecaca;margin:8px 0 0;font-size:14px;">Subscription Confirmation</p>
    </div>

    <!-- Body -->
    <div style="padding:32px;">
      <h2 style="margin:0 0 4px;color:#111827;font-size:22px;">
        Welcome to ${planInfo.name}! ${planInfo.badge}
      </h2>
      <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">
        Hi ${user.name || "there"}, your subscription is now active.
      </p>

      <!-- Plan card -->
      <div style="background:#f9fafb;border:1.5px solid #e5e7eb;border-radius:10px;padding:20px 24px;margin-bottom:24px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <span style="font-weight:700;font-size:18px;color:#111827;">${planInfo.name} Plan</span>
          <span style="font-size:20px;font-weight:700;color:${planInfo.color};">₹${planInfo.price}<span style="font-size:13px;font-weight:400;color:#6b7280;">/mo</span></span>
        </div>
        <table style="width:100%;border-collapse:collapse;">
          ${featureRows}
        </table>
      </div>

      <!-- Transaction details -->
      <div style="border-top:1px solid #e5e7eb;padding-top:20px;">
        <h3 style="font-size:14px;font-weight:600;color:#374151;margin:0 0 12px;text-transform:uppercase;letter-spacing:0.5px;">Transaction Details</h3>
        <table style="width:100%;font-size:14px;color:#374151;">
          <tr>
            <td style="padding:5px 0;color:#6b7280;">Payment ID</td>
            <td style="padding:5px 0;text-align:right;font-family:monospace;">${txn.razorpayPaymentId}</td>
          </tr>
          <tr>
            <td style="padding:5px 0;color:#6b7280;">Order ID</td>
            <td style="padding:5px 0;text-align:right;font-family:monospace;">${txn.razorpayOrderId}</td>
          </tr>
          <tr>
            <td style="padding:5px 0;color:#6b7280;">Amount Paid</td>
            <td style="padding:5px 0;text-align:right;font-weight:600;">₹${planInfo.price}.00</td>
          </tr>
          <tr>
            <td style="padding:5px 0;color:#6b7280;">Date</td>
            <td style="padding:5px 0;text-align:right;">${paidDate}</td>
          </tr>
          <tr>
            <td style="padding:5px 0;color:#6b7280;">Account</td>
            <td style="padding:5px 0;text-align:right;">${user.email}</td>
          </tr>
        </table>
      </div>

      <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;text-align:center;">
        Thank you for subscribing! Enjoy your upgraded YourTube experience.<br/>
        Questions? Reply to this email and we'll help.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#f3f4f6;padding:16px 32px;text-align:center;">
      <p style="margin:0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} YourTube. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `;
};

// ─── Controllers ───────────────────────────────────────────────────────────

/**
 * GET /subscription/plans
 * Returns static plan configuration.
 */
export const getplans = (req, res) => {
  return res.status(200).json(PLAN_CONFIG);
};

/**
 * POST /subscription/order
 * Body: { userId, plan }
 * Creates a Razorpay order and returns checkout data.
 */
export const createorder = async (req, res) => {
  const { userId, plan } = req.body;

  if (!userId) {
    return res.status(401).json({ message: "You must be signed in." });
  }

  const planInfo = PLAN_CONFIG[plan];
  if (!planInfo || plan === "free") {
    return res.status(400).json({ message: "Invalid plan selected." });
  }

  try {
    const user = await users.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: planInfo.priceInPaise,
      currency: "INR",
      receipt: `order_${userId}_${plan}_${Date.now()}`,
      notes: { userId: userId.toString(), plan },
    });

    // Persist order as a pending transaction
    await transaction.create({
      userId,
      razorpayOrderId: order.id,
      plan,
      amount: planInfo.priceInPaise,
      currency: "INR",
      status: "created",
    });

    return res.status(200).json({
      orderId: order.id,
      amount: planInfo.priceInPaise,
      currency: "INR",
      key: process.env.RAZORPAY_KEY_ID,
      planName: planInfo.name,
      userName: user.name,
      userEmail: user.email,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return res.status(500).json({ message: "Could not create payment order." });
  }
};

/**
 * POST /subscription/verify
 * Body: { razorpayOrderId, razorpayPaymentId, razorpaySignature, userId, plan }
 * Verifies HMAC signature, upgrades plan, sends invoice email.
 */
export const verifypayment = async (req, res) => {
  const {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    userId,
    plan,
  } = req.body;

  // Verify signature
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  if (expectedSignature !== razorpaySignature) {
    await transaction.findOneAndUpdate(
      { razorpayOrderId },
      { status: "failed" }
    );
    return res.status(400).json({ message: "Payment verification failed." });
  }

  try {
    // Update transaction record
    const txn = await transaction.findOneAndUpdate(
      { razorpayOrderId },
      {
        razorpayPaymentId,
        razorpaySignature,
        status: "paid",
        paidAt: new Date(),
      },
      { new: true }
    );

    // Update user plan
    const updatedUser = await users.findByIdAndUpdate(
      userId,
      { $set: { plan, planUpdatedAt: new Date() } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    // Send confirmation email
    const planInfo = PLAN_CONFIG[plan];
    try {
      await mailer.sendMail({
        from: `"YourTube" <${process.env.GMAIL_USER}>`,
        to: updatedUser.email,
        subject: `🎉 YourTube — Your ${planInfo.name} subscription is active!`,
        html: buildInvoiceEmail(updatedUser, plan, txn),
      });
    } catch (mailErr) {
      // Non-fatal: log but don't fail the request
      console.error("Email send error:", mailErr.message);
    }

    return res.status(200).json({
      success: true,
      message: `Plan upgraded to ${planInfo.name} successfully!`,
      user: updatedUser,
      transactionId: txn.razorpayPaymentId,
      plan: planInfo.name,
      amount: planInfo.price,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

/**
 * GET /subscription/transactions/:userId
 * Returns all payment transactions for a user.
 */
export const gettransactions = async (req, res) => {
  const { userId } = req.params;
  try {
    const txns = await transaction
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();
    return res.status(200).json(txns);
  } catch (error) {
    console.error("Get transactions error:", error);
    return res.status(500).json({ message: "Something went wrong." });
  }
};
