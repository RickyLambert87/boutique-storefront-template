import express from "express";
import {
  getStoreSettings,
  updateStoreSettings,
} from "../controllers/settings.controller.js";
import { adminRoute, protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getStoreSettings);
router.put(
  "/",
  express.json({ limit: "15mb" }),
  protectRoute,
  adminRoute,
  updateStoreSettings
);

export default router;
