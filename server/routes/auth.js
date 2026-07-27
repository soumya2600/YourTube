import express from "express";
import { login, updateprofile, verifyOtp, updateTheme } from "../controllers/auth.js";
const routes = express.Router();

routes.post("/login", login);
routes.post("/verifyOtp", verifyOtp);
routes.patch("/update/:id", updateprofile);
routes.patch("/updateTheme/:id", updateTheme);
export default routes;
