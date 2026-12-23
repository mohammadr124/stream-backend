import express from "express";
import { log } from "node:console";
import helmet from "helmet"
import cors from "cors"
import morgan from "morgan";
import "dotenv/config"
import cookieParser from "cookie-parser";
import userRouter from "./router/user.js";
import otpRouter from "./router/otp.js";
import { createServer } from "http";
import meetingRouter from "./router/meeting.js";
import { initSocket } from "./socket/index.js";
import { createNotifSocket } from "./socket/notif.js";
import { creatMeetingSocket } from "./socket/meeting.js";
// import { connectTodb } from "./util/db.js";

const app = express();
app.use(helmet())
app.use(express.json())
app.use(cors({
  credentials: true,
  origin: ["http://localhost:5173"]
}))
app.use(cookieParser())
app.use(morgan("dev"))


const httpServer = createServer(app)
export const io = initSocket(httpServer)

createNotifSocket()
creatMeetingSocket()
// await connectTodb()

app.use("/api/v1/user", userRouter)
app.use("/api/v1/otp", otpRouter)
app.use("/api/v1/meeting", meetingRouter)


const port = process.env.port;
httpServer.listen(port ? port : 3000, () => {
  log(`server run in port ${port}`);
});
