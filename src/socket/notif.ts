import { log } from "node:console";
import { parseCookie } from "cookie";
import { io } from "../server.js";
import { verifyTokenFunc } from "../util/token.js";
import { connectTodb } from "../util/db.js";
import User from "../models/user.js";
import Notification from "../models/notification.js";
import { Sequelize } from "sequelize";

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
      where: Sequelize.where(
        Sequelize.fn(
          "JSON_CONTAINS",
          Sequelize.col("members"),
          JSON.stringify(userId),
        ),
        1,
      ),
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
  io.of("/notification").use(async (socket, next) => {
    const cookies = socket.handshake.headers.cookie;
    if (!cookies) {
      return next(
        new Error(
          "عدم دسترسی، برای دسترسی شما بایستی وارد حساب کاربری خود شوید",
        ),
      );
    }

    const parsedCookie = parseCookie(cookies);
    const authToken = parsedCookie.auth_token;

    if (!authToken) {
      return next(
        new Error(
          "عدم دسترسی، برای دسترسی شما بایستی وارد حساب کاربری خود شوید",
        ),
      );
    }

    const info: any = verifyTokenFunc(authToken);

    if (!info || !info.email) {
      return next(
        new Error(
          "عدم دسترسی، برای دسترسی شما بایستی وارد حساب کاربری خود شوید",
        ),
      );
    }

    await connectTodb();
    try {
      const user = (await User.findOne({
        where: { email: info.email },
      })) as any;

      if (!user) {
        return next(new Error("کاربری با این اطلاعات بافت نشد"));
      }

      socket.data.userId = user.id;
      next();
    } catch (err) {
      log("error in notification web socket ===>", err);
      return next(new Error("خطا در اتصال"));
    }
  });

  io.of("/notification").on("connection", async (socket) => {
    const { userId } = socket.data;
    socket.join(`user:${userId}`);

    const notifications = await getMynotif(userId);

    if (Array.isArray(notifications)) {
      socket.emit("get-notifs", notifications);
    } else {
      socket.emit("error-get-notifs", notifications);
    }

     socket.on("disconnect", () => {
      log("user disconnescted => ", userId);
    });
  });
};
