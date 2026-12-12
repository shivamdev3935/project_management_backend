import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = Router()
router.use(verifyJWT)

router
   .route("/")
   .get()

export default router