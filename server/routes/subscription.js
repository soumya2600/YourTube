import express from "express";
import {
  getplans,
  createorder,
  verifypayment,
  gettransactions,
} from "../controllers/subscription.js";

const routes = express.Router();

routes.get("/plans", getplans);
routes.post("/order", createorder);
routes.post("/verify", verifypayment);
routes.get("/transactions/:userId", gettransactions);

export default routes;
