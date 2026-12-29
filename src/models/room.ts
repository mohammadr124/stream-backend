import { DataTypes } from "sequelize";
import sequelize from "../util/db.js";
import User from "./user.js";
import Meeting from "./meeting.js";

const Room = sequelize.define("room", {
  id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  },
  roomId: {
    type: DataTypes.STRING,
    field: "room_id",
    allowNull: false,
  },
  owner: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: "id",
    },
  },
  members: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  startedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: "started_at"
  },
  endedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: "ended_at"
  },
  joinedMembers: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  meeting: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references:{
      model: Meeting,
      key: "id"
    }
  }
});

export default Room