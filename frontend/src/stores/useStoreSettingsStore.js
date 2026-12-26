import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios";
import { DEFAULT_STORE_SETTINGS } from "../lib/categories";
import { applyThemePreset } from "../lib/themes";

const syncDocumentMetadata = (settings) => {
  if (typeof document === "undefined") return;
  const name = settings.storeName || DEFAULT_STORE_SETTINGS.storeName;
  const tagline = settings.tagline || "";
  document.title = tagline ? `${name} — ${tagline}` : name;
  applyThemePreset(settings.themePreset);
};

export const useStoreSettingsStore = create((set) => ({
  settings: DEFAULT_STORE_SETTINGS,
  loading: false,
  saving: false,
  loadedFromServer: false,

  fetchSettings: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/settings");
      const merged = {
        ...DEFAULT_STORE_SETTINGS,
        ...response.data,
        policies: {
          ...DEFAULT_STORE_SETTINGS.policies,
          ...(response.data?.policies || {}),
        },
        categories:
          Array.isArray(response.data?.categories) &&
          response.data.categories.length > 0
            ? response.data.categories
            : DEFAULT_STORE_SETTINGS.categories,
      };
      syncDocumentMetadata(merged);
      set({ settings: merged, loading: false, loadedFromServer: true });
    } catch {
      // Keep clean defaults when backend is offline (e.g. static preview)
      syncDocumentMetadata(DEFAULT_STORE_SETTINGS);
      set({ loading: false });
    }
  },

  updateSettings: async (updates) => {
    set({ saving: true });
    try {
      const response = await axios.put("/settings", updates);
      const merged = {
        ...DEFAULT_STORE_SETTINGS,
        ...response.data,
        policies: {
          ...DEFAULT_STORE_SETTINGS.policies,
          ...(response.data?.policies || {}),
        },
      };
      syncDocumentMetadata(merged);
      set({ settings: merged, saving: false, loadedFromServer: true });
      toast.success("Store settings saved");
      return true;
    } catch (error) {
      set({ saving: false });
      toast.error(
        error.response?.data?.message || "Failed to save store settings"
      );
      return false;
    }
  },
}));
