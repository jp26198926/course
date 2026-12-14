import express from "express";
import { protectedDemo } from "../controllers/demo.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const demoRouter = express.Router();

demoRouter.get("/protected", authenticate, protectedDemo);

export default demoRouter;
