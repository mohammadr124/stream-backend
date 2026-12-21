
import type { Server } from "node:http";
import {
  Server as socketServer,
  type DefaultEventsMap,
} from "socket.io";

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

