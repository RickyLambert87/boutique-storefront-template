import mongoose from "mongoose";
import cloudinary, { isCloudinaryConfigured } from "../lib/cloudinary.js";
import { ALL_PRODUCTS_SLUG, PRODUCT_CATEGORIES } from "../lib/categories.js";
import Product from "../models/product.model.js";

const extractCloudinaryPublicId = (imageUrl) => {
  if (typeof imageUrl !== "string") return null;
  const cleanUrl = imageUrl.split("?")[0];
  const match = cleanUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
  return match ? match[1] : null;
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
      typeof req.body.category === "string" ? req.body.category.trim() : "";
    const price = Number(req.body.price);
    const image =
      typeof req.body.image === "string" ? req.body.image.trim() : "";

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

    if (!PRODUCT_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Invalid product category" });
    }

    if (!image) {
      return res.status(400).json({ message: "Product image is required" });
    }

    let imageUrl = "";
    if (image.startsWith("data:image/")) {
      if (!isCloudinaryConfigured()) {
        return res.status(503).json({
          message:
            "Image uploads are not configured yet (missing Cloudinary environment variables)",
        });
      }
      const cloudinaryResponse = await cloudinary.uploader.upload(image, {
        folder: "products",
      });
      imageUrl = cloudinaryResponse.secure_url;
    } else if (/^https?:\/\//i.test(image) || image.startsWith("/")) {
      imageUrl = image;
    } else {
      return res.status(400).json({ message: "Invalid image format" });
    }

    const product = await Product.create({
      name,
      description,
      price: Math.round(price * 100) / 100,
      image: imageUrl,
      category,
    });

    return res.status(201).json(product);
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res.status(400).json({ message: firstError || "Invalid product" });
    }
    console.error("Error in createProduct controller:", error.message);
    return res.status(500).json({ message: "Failed to create product" });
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

    if (
      product.image &&
      product.image.includes("res.cloudinary.com") &&
      isCloudinaryConfigured()
    ) {
      const publicId = extractCloudinaryPublicId(product.image);
      if (publicId) {
        try {
          await cloudinary.uploader.destroy(publicId);
        } catch (cloudError) {
          console.error(
            "Error deleting image from Cloudinary:",
            cloudError.message
          );
        }
      }
    }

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
      { $sample: { size: 4 } },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          image: 1,
          price: 1,
          category: 1,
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
