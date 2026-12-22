import { io } from "../server.js";
import { socketMiddleware } from "./index.js";

export const creatMeetingSocket = () => {
  {
    io.of("/meeting").use(socketMiddleware);

    io.of("/meeting").on("connection", (socket) => {
      const { userId } = socket.data;
      socket.join(`user:${userId}`);
    });
  }
};
