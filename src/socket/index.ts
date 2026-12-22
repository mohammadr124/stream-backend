import type { Server } from "node:http";
import { Server as socketServer, type DefaultEventsMap } from "socket.io";
import { connectTodb } from "../util/db.js";
import { verifyTokenFunc } from "../util/token.js";
import { parseCookie } from "cookie";
import type { Socket, ExtendedError } from "socket.io";
import User from "../models/user.js";
import { log } from "node:console";

let io: socketServer<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>;
export const initSocket = (httpServer: Server) => {
  io = new socketServer(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
    cookie: {
      name: "io",
      path: "/",
      httpOnly: true,
      sameSite: "strict",
    },
  });

  return io;
};

export const socketMiddleware = async (
  socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>,
  next: (err?: ExtendedError | undefined) => void,
) => {
  const cookies = socket.handshake.headers.cookie;
  if (!cookies) {
    return next(
      new Error("عدم دسترسی، برای دسترسی شما بایستی وارد حساب کاربری خود شوید"),
    );
  }

  const parsedCookie = parseCookie(cookies);
  const authToken = parsedCookie.auth_token;

  if (!authToken) {
    return next(
      new Error("عدم دسترسی، برای دسترسی شما بایستی وارد حساب کاربری خود شوید"),
    );
  }

  const info: any = verifyTokenFunc(authToken);

  if (!info || !info.email) {
    return next(
      new Error("عدم دسترسی، برای دسترسی شما بایستی وارد حساب کاربری خود شوید"),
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
};
