import { log } from "node:console";
import { parseCookie } from "cookie";
import { io } from "../server.js";
import { verifyTokenFunc } from "../util/token.js";
import { connectTodb } from "../util/db.js";
import User from "../models/user.js";
import Notification from "../models/notification.js";
import { Sequelize } from "sequelize";
import { socketMiddleware } from "./index.js";

type Notif =  { 
  id:number,
  isRead: boolean,
  text: string; 
  title: string 
  status: "success"| "error"| "message"| "warning"
  createdAt: Date | number| string
   members: number[]
}

type NotifError = {
  success: boolean;
  title: string;
  messages: string;
};


const getMynotif: (userId: number) => Promise< Notif[] |NotifError>= async (userId) => {
  await connectTodb();
  try {
    const notifs = await Notification.findAll({
      where: {
        owner: userId
      },
      order: [
        ["createdAt", "ASC"]
      ]
    });

    const result = notifs.map((notif) => notif.toJSON()) as Notif[];
    return result;
  } catch (err) {
    log("err in get my notifs ===> ", err);
    return {
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    };
  }
}

export const createNotifSocket = () => {

  io.of("/notification").use(socketMiddleware);

  io.of("/notification").on("connection", async (socket) => {
    const {userId} = socket.data
    socket.join(`user:${userId}`)

    const notifications = await getMynotif(userId)

    if(Array.isArray(notifications)) {
      socket.emit("get-notifs", notifications)
    } else {
      socket.emit("error-get-notifs",notifications)
    }

    socket.on("disconnect" , () => {
      log("user disconnescted => ",userId)
    })
  });
};
