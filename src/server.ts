import express from "express";
import { log } from "node:console";
import helmet from "helmet"
import cors from "cors"
import morgan from "morgan";
import "dotenv/config"
import cookieParser from "cookie-parser";
import userRouter from "./router/user.js";
import otpRouter from "./router/otp.js";

const app = express();
app.use(helmet())
app.use(express.json())
app.use(cors({
  credentials: true,
  origin: ["http://localhost:5173"]
}))
app.use(cookieParser())
app.use(morgan("dev"))


app.use("/api/v1/user", userRouter)
app.use("/api/v1/otp", otpRouter)

const port = process.env.port;
app.listen(port ? port : 3000, () => {
  log(`server run in port ${port}`);
});
