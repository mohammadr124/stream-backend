import { DataTypes } from "sequelize";
import sequelize from "../util/db.js";

const User = sequelize.define(
  "user",
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userRoomId: {
      field: "user_room_id",
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "caht-room-5245",
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      field: "last_name",
      type: DataTypes.STRING,
      allowNull: false,
    },
    fullName: {
      type: DataTypes.VIRTUAL,
      get() {
        const rawValue = `${this.getDataValue("name")} ${this.getDataValue("lastName")}`;
        return rawValue;
      },
    },
    password: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    avatar: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
      defaultValue: null
    },
    baner: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
      defaultValue: null
    }
  },
  { paranoid: true },
);

export default User;
