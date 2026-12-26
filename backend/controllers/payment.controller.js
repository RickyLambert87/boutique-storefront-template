import crypto from "crypto";
import mongoose from "mongoose";
import Coupon from "../models/coupon.model.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import { getStripe } from "../lib/stripe.js";
import { getOrCreateStoreSettings } from "./settings.controller.js";

const MAX_CART_LINE_ITEMS = 50;
const MAX_ITEM_QUANTITY = 99;

export const createCheckoutSession = async (req, res) => {
  try {
    const stripe = getStripe();
    const settings = await getOrCreateStoreSettings();
    const { products, couponCode } = req.body;

    if (
      !Array.isArray(products) ||
      products.length === 0 ||
      products.length > MAX_CART_LINE_ITEMS
    ) {
      return res
        .status(400)
        .json({ message: "Invalid or empty products list" });
    }

    const requestedQtyMap = new Map();
    for (const item of products) {
      const id = String(item?._id || item?.id || "");
      const quantity = Number(item?.quantity);

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid product in basket" });
      }
      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_ITEM_QUANTITY
      ) {
        return res
          .status(400)
          .json({ message: "Invalid item quantity in basket" });
      }

      requestedQtyMap.set(
        id,
        Math.min(MAX_ITEM_QUANTITY, (requestedQtyMap.get(id) || 0) + quantity)
      );
    }

    const productIds = Array.from(requestedQtyMap.keys());
    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();

    if (dbProducts.length !== productIds.length) {
      return res.status(400).json({
        message: "One or more items in your basket are no longer available",
      });
    }

    const soldOutItem = dbProducts.find((p) => p.inStock === false);
    if (soldOutItem) {
      return res.status(400).json({
        message: `"${soldOutItem.name}" is currently sold out. Please remove it from your basket to continue.`,
      });
    }

    const currency = settings.currency || "gbp";
    const allowedCountries =
      Array.isArray(settings.shippingCountries) &&
      settings.shippingCountries.length > 0
        ? settings.shippingCountries
        : ["GB"];

    let totalAmountMinor = 0;
    const verifiedItems = [];

    const lineItems = dbProducts.map((product) => {
      const quantity = requestedQtyMap.get(product._id.toString());
      const unitAmountMinor = Math.round(product.price * 100);
      totalAmountMinor += unitAmountMinor * quantity;

      verifiedItems.push({
        id: product._id.toString(),
        q: quantity,
        p: product.price,
      });

      const images = /^https?:\/\//i.test(product.image) ? [product.image] : [];

      return {
        price_data: {
          currency,
          product_data: {
            name: product.name,
            images,
          },
          unit_amount: unitAmountMinor,
        },
        quantity,
      };
    });

    let coupon = null;
    const normalizedCouponCode =
      typeof couponCode === "string" ? couponCode.trim().toUpperCase() : "";

    if (normalizedCouponCode) {
      coupon = await Coupon.findOne({
        code: normalizedCouponCode,
        userId: req.user._id,
        isActive: true,
        expirationDate: { $gt: new Date() },
      });

      if (!coupon) {
        return res
          .status(400)
          .json({ message: "Coupon is invalid or has expired" });
      }

      totalAmountMinor -= Math.round(
        (totalAmountMinor * coupon.discountPercentage) / 100
      );
    }

    if (!process.env.CLIENT_URL) {
      return res.status(503).json({
        message: "Checkout redirect URL (CLIENT_URL) is not configured",
      });
    }

    const serializedItems = JSON.stringify(verifiedItems);
    if (serializedItems.length > 500) {
      return res.status(400).json({
        message:
          "Too many distinct products in a single checkout. Please split into two orders.",
      });
    }

    const session = await stripe.checkout.sessions.create({
      // Omitting payment_method_types allows Stripe Dashboard to dynamically show
      // Card, Apple Pay, Google Pay, PayPal, and Revolut Pay automatically.
      line_items: lineItems,
      mode: "payment",
      customer_email: req.user.email,
      shipping_address_collection: {
        allowed_countries: allowedCountries,
      },
      success_url: `${process.env.CLIENT_URL}/purchase-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/purchase-cancel`,
      discounts: coupon
        ? [
            {
              coupon: await createStripeCoupon(
                stripe,
                coupon.discountPercentage
              ),
            },
          ]
        : [],
      metadata: {
        userId: req.user._id.toString(),
        couponCode: coupon ? coupon.code : "",
        products: serializedItems,
      },
    });

    return res.status(200).json({
      id: session.id,
      url: session.url,
      totalAmount: totalAmountMinor / 100,
    });
  } catch (error) {
    console.error("Error processing checkout:", error.message);
    return res
      .status(500)
      .json({ message: "Unable to start checkout session" });
  }
};

export const fulfillCheckoutSession = async (session) => {
  const existingOrder = await Order.findOne({ stripeSessionId: session.id });
  if (existingOrder) {
    return { order: existingOrder, alreadyProcessed: true };
  }

  const userId = session.metadata?.userId;
  const couponCode = session.metadata?.couponCode || null;

  if (!userId || !mongoose.isValidObjectId(userId)) {
    throw new Error("Missing valid userId in Stripe session metadata");
  }

  if (couponCode) {
    await Coupon.findOneAndUpdate(
      { code: couponCode, userId },
      { isActive: false }
    );
  }

  const parsedItems = JSON.parse(session.metadata?.products || "[]");
  const productIds = parsedItems.map((item) => item.id);
  const dbProducts = await Product.find({ _id: { $in: productIds } })
    .select("name")
    .lean();
  const nameMap = new Map(dbProducts.map((p) => [p._id.toString(), p.name]));

  const stripeShipping =
    session.shipping_details ||
    session.collected_information?.shipping_details ||
    null;
  const address = stripeShipping?.address || session.customer_details?.address;

  const newOrder = new Order({
    user: userId,
    products: parsedItems.map((item) => ({
      product: item.id,
      name: nameMap.get(item.id) || undefined,
      quantity: item.q ?? item.quantity,
      price: item.p ?? item.price,
    })),
    totalAmount: (session.amount_total || 0) / 100,
    currency: session.currency || "gbp",
    couponCode,
    customerName:
      session.customer_details?.name || stripeShipping?.name || "",
    customerEmail: session.customer_details?.email || "",
    shippingAddress: {
      name: stripeShipping?.name || session.customer_details?.name || "",
      line1: address?.line1 || "",
      line2: address?.line2 || "",
      city: address?.city || "",
      state: address?.state || "",
      postalCode: address?.postal_code || "",
      country: address?.country || "",
    },
    status: "paid",
    stripeSessionId: session.id,
  });

  try {
    await newOrder.save();
  } catch (saveError) {
    if (saveError.code === 11000) {
      const duplicateOrder = await Order.findOne({
        stripeSessionId: session.id,
      });
      if (duplicateOrder) {
        return { order: duplicateOrder, alreadyProcessed: true };
      }
    }
    throw saveError;
  }

  await User.findByIdAndUpdate(userId, { $set: { cartItems: [] } });

  const settings = await getOrCreateStoreSettings();
  const thresholdMinor = Math.round(
    (settings.rewardCouponThreshold || 0) * 100
  );
  if (
    settings.rewardCouponEnabled &&
    thresholdMinor > 0 &&
    (session.amount_total || 0) >= thresholdMinor
  ) {
    await createNewCoupon(userId, settings.rewardCouponDiscount || 10);
  }

  return { order: newOrder, alreadyProcessed: false };
};

export const checkoutSuccess = async (req, res) => {
  try {
    const stripe = getStripe();
    const sessionId =
      typeof req.body.sessionId === "string" ? req.body.sessionId.trim() : "";

    if (!sessionId) {
      return res.status(400).json({ message: "Missing Stripe session ID" });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.metadata?.userId !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorised to view this checkout session" });
    }

    if (session.payment_status !== "paid") {
      return res.status(400).json({
        message: "Payment has not been completed for this session",
        paymentStatus: session.payment_status,
      });
    }

    const { order } = await fulfillCheckoutSession(session);

    return res.status(200).json({
      success: true,
      message: "Payment confirmed and order recorded.",
      orderId: order._id,
      totalAmount: order.totalAmount,
      currency: order.currency,
    });
  } catch (error) {
    console.error("Error processing successful checkout:", error.message);
    return res
      .status(500)
      .json({ message: "Error confirming your order. Please contact support." });
  }
};

export const handleStripeWebhook = async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ message: "Stripe webhook is not configured" });
  }

  const signature = req.headers["stripe-signature"];
  if (!signature) {
    return res.status(400).json({ message: "Missing stripe-signature header" });
  }

  let event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error.message);
    return res.status(400).send("Webhook signature verification failed");
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      if (session.payment_status === "paid") {
        await fulfillCheckoutSession(session);
      }
    }
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error handling Stripe webhook event:", error.message);
    return res.status(500).json({ message: "Webhook handler error" });
  }
};

async function createStripeCoupon(stripe, discountPercentage) {
  const coupon = await stripe.coupons.create({
    percent_off: discountPercentage,
    duration: "once",
  });

  return coupon.id;
}

async function createNewCoupon(userId, discountPercentage = 10) {
  await Coupon.findOneAndDelete({ userId });

  const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const newCoupon = new Coupon({
    code: `REWARD${randomSuffix}`,
    discountPercentage,
    expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    userId,
  });

  await newCoupon.save();
  return newCoupon;
}
