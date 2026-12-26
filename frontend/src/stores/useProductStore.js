import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios";

export const useProductStore = create((set) => ({
  products: [],
  loading: false,
  error: null,

  setProducts: (products) => set({ products }),

  createProduct: async (productData) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.post("/products", productData);
      set((prevState) => ({
        products: [res.data, ...prevState.products],
        loading: false,
      }));
      toast.success("Product created successfully");
      return true;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to create product";
      toast.error(message);
      set({ loading: false, error: message });
      return false;
    }
  },

  updateProduct: async (productId, updates) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.put(`/products/${productId}`, updates);
      set((prevState) => ({
        products: prevState.products.map((product) =>
          product._id === productId ? res.data : product
        ),
        loading: false,
      }));
      toast.success("Product updated");
      return true;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to update product";
      toast.error(message);
      set({ loading: false, error: message });
      return false;
    }
  },

  fetchAllProducts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get("/products");
      set({ products: response.data.products || [], loading: false });
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to fetch products";
      set({ error: message, loading: false });
      toast.error(message);
    }
  },

  fetchProductsByCategory: async (category) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get(
        `/products/category/${encodeURIComponent(category)}`
      );
      set({ products: response.data.products || [], loading: false });
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to load products";
      set({ products: [], error: message, loading: false });
      toast.error(message);
    }
  },

  deleteProduct: async (productId) => {
    set({ loading: true, error: null });
    try {
      await axios.delete(`/products/${productId}`);
      set((prevState) => ({
        products: prevState.products.filter(
          (product) => product._id !== productId
        ),
        loading: false,
      }));
      toast.success("Product deleted");
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to delete product";
      set({ loading: false, error: message });
      toast.error(message);
    }
  },

  toggleFeaturedProduct: async (productId) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.patch(`/products/${productId}`);
      set((prevState) => ({
        products: prevState.products.map((product) =>
          product._id === productId
            ? { ...product, isFeatured: response.data.isFeatured }
            : product
        ),
        loading: false,
      }));
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to update product";
      set({ loading: false, error: message });
      toast.error(message);
    }
  },

  fetchFeaturedProducts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get("/products/featured");
      set({
        products: Array.isArray(response.data) ? response.data : [],
        loading: false,
      });
    } catch (error) {
      set({
        products: [],
        error: error.response?.data?.message || "Failed to fetch products",
        loading: false,
      });
    }
  },
}));
