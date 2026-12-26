import mongoose from "mongoose";
import Order from "../models/order.model.js";

const VALID_ORDER_STATUSES = [
  "paid",
  "processing",
  "shipped",
  "delivered",
  "refunded",
];

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({ orders });
  } catch (error) {
    console.error("Error in getAllOrders controller:", error.message);
    return res.status(500).json({ message: "Failed to load orders" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.json({ orders });
  } catch (error) {
    console.error("Error in getMyOrders controller:", error.message);
    return res.status(500).json({ message: "Failed to load your orders" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const status =
      typeof req.body.status === "string"
        ? req.body.status.trim().toLowerCase()
        : "";

    if (!VALID_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("user", "name email")
      .lean();

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.json(order);
  } catch (error) {
    console.error("Error in updateOrderStatus controller:", error.message);
    return res.status(500).json({ message: "Failed to update order status" });
  }
};
