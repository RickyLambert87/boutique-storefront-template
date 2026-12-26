import mongoose from "mongoose";
import cloudinary, { isCloudinaryConfigured } from "../lib/cloudinary.js";
import { getOrCreateStoreSettings } from "./settings.controller.js";
import Product from "../models/product.model.js";

const ALL_PRODUCTS_SLUG = "all-products";

const extractCloudinaryPublicId = (imageUrl) => {
  if (typeof imageUrl !== "string") return null;
  const cleanUrl = imageUrl.split("?")[0];
  const match = cleanUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
  return match ? match[1] : null;
};

const uploadProductImage = async (image) => {
  if (image.startsWith("data:image/")) {
    if (!isCloudinaryConfigured()) {
      const err = new Error(
        "Image uploads are not configured yet (missing Cloudinary environment variables)"
      );
      err.statusCode = 503;
      throw err;
    }
    const cloudinaryResponse = await cloudinary.uploader.upload(image, {
      folder: "products",
    });
    return cloudinaryResponse.secure_url;
  }

  if (/^https?:\/\//i.test(image) || image.startsWith("/")) {
    return image;
  }

  const err = new Error("Invalid image format");
  err.statusCode = 400;
  throw err;
};

const deleteCloudinaryImage = async (imageUrl) => {
  if (
    !imageUrl ||
    !imageUrl.includes("res.cloudinary.com") ||
    !isCloudinaryConfigured()
  ) {
    return;
  }
  const publicId = extractCloudinaryPublicId(imageUrl);
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (cloudError) {
    console.error("Error deleting image from Cloudinary:", cloudError.message);
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    return res.json({ products });
  } catch (error) {
    console.error("Error in getAllProducts controller:", error.message);
    return res.status(500).json({ message: "Failed to fetch products" });
  }
};

export const getFeaturedProducts = async (req, res) => {
  try {
    const featuredProducts = await Product.find({ isFeatured: true })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(featuredProducts);
  } catch (error) {
    console.error("Error in getFeaturedProducts controller:", error.message);
    return res
      .status(500)
      .json({ message: "Failed to fetch featured products" });
  }
};

export const getProductById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.json(product);
  } catch (error) {
    console.error("Error in getProductById controller:", error.message);
    return res.status(500).json({ message: "Failed to fetch product" });
  }
};

export const createProduct = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const description =
      typeof req.body.description === "string"
        ? req.body.description.trim()
        : "";
    const category =
      typeof req.body.category === "string"
        ? req.body.category.trim().toLowerCase()
        : "";
    const price = Number(req.body.price);
    const image =
      typeof req.body.image === "string" ? req.body.image.trim() : "";
    const inStock =
      typeof req.body.inStock === "boolean" ? req.body.inStock : true;

    if (!name || !description || !category) {
      return res
        .status(400)
        .json({ message: "Name, description, and category are required" });
    }

    if (!Number.isFinite(price) || price < 0) {
      return res
        .status(400)
        .json({ message: "Price must be a valid non-negative number" });
    }

    const settings = await getOrCreateStoreSettings();
    const validSlugs = new Set(settings.categories.map((c) => c.slug));
    if (!validSlugs.has(category)) {
      return res.status(400).json({ message: "Invalid product category" });
    }

    if (!image) {
      return res.status(400).json({ message: "Product image is required" });
    }

    const imageUrl = await uploadProductImage(image);

    const product = await Product.create({
      name,
      description,
      price: Math.round(price * 100) / 100,
      image: imageUrl,
      category,
      inStock,
    });

    return res.status(201).json(product);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res.status(400).json({ message: firstError || "Invalid product" });
    }
    console.error("Error in createProduct controller:", error.message);
    return res.status(500).json({ message: "Failed to create product" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (typeof req.body.name === "string") {
      const name = req.body.name.trim();
      if (!name) {
        return res.status(400).json({ message: "Product name is required" });
      }
      product.name = name;
    }

    if (typeof req.body.description === "string") {
      const description = req.body.description.trim();
      if (!description) {
        return res
          .status(400)
          .json({ message: "Product description is required" });
      }
      product.description = description;
    }

    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (!Number.isFinite(price) || price < 0) {
        return res
          .status(400)
          .json({ message: "Price must be a valid non-negative number" });
      }
      product.price = Math.round(price * 100) / 100;
    }

    if (typeof req.body.category === "string") {
      const category = req.body.category.trim().toLowerCase();
      const settings = await getOrCreateStoreSettings();
      const validSlugs = new Set(settings.categories.map((c) => c.slug));
      if (!validSlugs.has(category)) {
        return res.status(400).json({ message: "Invalid product category" });
      }
      product.category = category;
    }

    if (typeof req.body.inStock === "boolean") {
      product.inStock = req.body.inStock;
    }

    if (typeof req.body.isFeatured === "boolean") {
      product.isFeatured = req.body.isFeatured;
    }

    if (typeof req.body.image === "string" && req.body.image.trim()) {
      const incomingImage = req.body.image.trim();
      if (incomingImage !== product.image) {
        const previousImage = product.image;
        product.image = await uploadProductImage(incomingImage);
        await deleteCloudinaryImage(previousImage);
      }
    }

    const updated = await product.save();
    return res.json(updated);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res.status(400).json({ message: firstError || "Invalid product" });
    }
    console.error("Error in updateProduct controller:", error.message);
    return res.status(500).json({ message: "Failed to update product" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await deleteCloudinaryImage(product.image);
    await Product.findByIdAndDelete(req.params.id);

    return res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error in deleteProduct controller:", error.message);
    return res.status(500).json({ message: "Failed to delete product" });
  }
};

export const getRecommendedProducts = async (req, res) => {
  try {
    const products = await Product.aggregate([
      { $match: { inStock: { $ne: false } } },
      { $sample: { size: 4 } },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          image: 1,
          price: 1,
          category: 1,
          inStock: 1,
        },
      },
    ]);

    return res.json(products);
  } catch (error) {
    console.error("Error in getRecommendedProducts controller:", error.message);
    return res
      .status(500)
      .json({ message: "Failed to fetch recommendations" });
  }
};

export const getProductsByCategory = async (req, res) => {
  const category = req.params.category?.trim().toLowerCase();
  try {
    if (category === ALL_PRODUCTS_SLUG) {
      const products = await Product.find({}).sort({ createdAt: -1 });
      return res.json({ products });
    }

    const products = await Product.find({ category }).sort({ createdAt: -1 });
    return res.json({ products });
  } catch (error) {
    console.error("Error in getProductsByCategory controller:", error.message);
    return res.status(500).json({ message: "Failed to fetch products" });
  }
};

export const toggleFeaturedProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.isFeatured = !product.isFeatured;
    const updatedProduct = await product.save();
    return res.json(updatedProduct);
  } catch (error) {
    console.error("Error in toggleFeaturedProduct controller:", error.message);
    return res.status(500).json({ message: "Failed to update product" });
  }
};
