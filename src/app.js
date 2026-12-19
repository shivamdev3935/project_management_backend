import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser";

import { healthcheckRoute } from "./controllers/healthcheck.controllers.js";
import authRouter from "./routes/auth.routes.js"
import projectRouter from "./routes/project.routes.js"
import taskRouter from "./routes/task.routes.js"

const app = express();

//basic express configuration setup
app.use(express.urlencoded({ extended: true })); //for url encoding data
app.use(express.json({ limit: "16kb" }));
app.use(express.static("public"));

//cors configuration
app.use(cors({
    credentials: true,
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    methods: ["GET", "PUT", "POST", "PATCH", "OPTIONS", "DELETE"],
    allowedHeaders: ["Authorization", "Content-Type"]
}))
app.use(cookieParser())


// route import 
app.use("/api/v1/healthcheck", healthcheckRoute)
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/project", projectRouter)
app.use("/api/v1/task", taskRouter)

app.get("/", (req, res) => {
   res.send("app is listening");
});

export default app;
