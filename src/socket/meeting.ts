import { Op, Sequelize } from "sequelize";
import Meeting from "../models/meeting.js";
import { io } from "../server.js";
import { connectTodb } from "../util/db.js";
import { socketMiddleware } from "./index.js";
import { log } from "node:console";


export const creatMeetingSocket = () => {
  {
    io.of("/meeting").use(socketMiddleware);

    io.of("/meeting").on("connection", async (socket) => {
      const { userId } = socket.data;
      socket.join(`user:${userId}`);
    });
  }
};
