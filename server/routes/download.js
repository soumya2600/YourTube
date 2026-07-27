import express from "express";
import {
  handledownload,
  getalldownloads,
  getdownloadstatus,
  upgradeplan,
} from "../controllers/download.js";

const routes = express.Router();

// Must be before /:userId to avoid route conflict
routes.get("/status/:userId", getdownloadstatus);
routes.patch("/upgrade/:userId", upgradeplan);

routes.get("/:userId", getalldownloads);
routes.post("/:videoId", handledownload);

export default routes;
