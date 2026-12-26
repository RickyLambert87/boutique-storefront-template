import Coupon from "../models/coupon.model.js";

export const getCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findOne({
      userId: req.user._id,
      isActive: true,
      expirationDate: { $gt: new Date() },
    });
    return res.json(coupon || null);
  } catch (error) {
    console.error("Error in getCoupon controller:", error.message);
    return res.status(500).json({ message: "Failed to load coupon" });
  }
};

export const validateCoupon = async (req, res) => {
  try {
    const code =
      typeof req.body.code === "string"
        ? req.body.code.trim().toUpperCase()
        : "";

    if (!code) {
      return res.status(400).json({ message: "Please enter a coupon code" });
    }

    const coupon = await Coupon.findOne({
      code,
      userId: req.user._id,
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    if (coupon.expirationDate < new Date()) {
      coupon.isActive = false;
      await coupon.save();
      return res.status(400).json({ message: "Coupon has expired" });
    }

    return res.json({
      message: "Coupon is valid",
      code: coupon.code,
      discountPercentage: coupon.discountPercentage,
    });
  } catch (error) {
    console.error("Error in validateCoupon controller:", error.message);
    return res.status(500).json({ message: "Failed to validate coupon" });
  }
};
