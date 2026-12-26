import mongoose from "mongoose";
import Product from "../models/product.model.js";

const MAX_ITEM_QUANTITY = 99;

const getCartItemProductId = (item) =>
  item.product ? item.product.toString() : item._id?.toString();

export const getCartProducts = async (req, res) => {
  try {
    const productIds = req.user.cartItems
      .map(getCartItemProductId)
      .filter((id) => mongoose.isValidObjectId(id));

    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const validCartItems = [];
    const cartResponse = [];

    for (const cartItem of req.user.cartItems) {
      const id = getCartItemProductId(cartItem);
      const product = productMap.get(id);
      if (product) {
        validCartItems.push({
          product: product._id,
          quantity: Math.max(1, Math.min(MAX_ITEM_QUANTITY, cartItem.quantity || 1)),
        });
        cartResponse.push({
          ...product.toJSON(),
          quantity: Math.max(1, Math.min(MAX_ITEM_QUANTITY, cartItem.quantity || 1)),
        });
      }
    }

    // Clean up deleted/orphaned items silently if any existed
    if (validCartItems.length !== req.user.cartItems.length) {
      req.user.cartItems = validCartItems;
      await req.user.save();
    }

    return res.json(cartResponse);
  } catch (error) {
    console.error("Error in getCartProducts controller:", error.message);
    return res.status(500).json({ message: "Failed to load cart" });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      return res.status(404).json({ message: "Product not found" });
    }

    const user = req.user;
    const existingItem = user.cartItems.find(
      (item) => getCartItemProductId(item) === productId
    );

    if (existingItem) {
      existingItem.product = productId;
      existingItem.quantity = Math.min(
        MAX_ITEM_QUANTITY,
        (existingItem.quantity || 1) + 1
      );
    } else {
      user.cartItems.push({ product: productId, quantity: 1 });
    }

    await user.save();
    return res.json(user.cartItems);
  } catch (error) {
    console.error("Error in addToCart controller:", error.message);
    return res.status(500).json({ message: "Failed to add item to cart" });
  }
};

export const removeAllFromCart = async (req, res) => {
  try {
    const { productId } = req.body || {};
    const user = req.user;

    if (!productId) {
      user.cartItems = [];
    } else {
      user.cartItems = user.cartItems.filter(
        (item) => getCartItemProductId(item) !== productId
      );
    }

    await user.save();
    return res.json(user.cartItems);
  } catch (error) {
    console.error("Error in removeAllFromCart controller:", error.message);
    return res.status(500).json({ message: "Failed to update cart" });
  }
};

export const updateQuantity = async (req, res) => {
  try {
    const { id: productId } = req.params;
    const quantity = Number(req.body.quantity);

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      quantity > MAX_ITEM_QUANTITY
    ) {
      return res.status(400).json({
        message: `Quantity must be a whole number between 0 and ${MAX_ITEM_QUANTITY}`,
      });
    }

    const user = req.user;
    const existingItem = user.cartItems.find(
      (item) => getCartItemProductId(item) === productId
    );

    if (!existingItem) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    if (quantity === 0) {
      user.cartItems = user.cartItems.filter(
        (item) => getCartItemProductId(item) !== productId
      );
    } else {
      existingItem.product = productId;
      existingItem.quantity = quantity;
    }

    await user.save();
    return res.json(user.cartItems);
  } catch (error) {
    console.error("Error in updateQuantity controller:", error.message);
    return res.status(500).json({ message: "Failed to update quantity" });
  }
};
