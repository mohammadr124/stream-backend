import { DataTypes } from "sequelize";
import sequelize from "../util/db.js";
import User from "./user.js";

const Notification = sequelize.define("notification", {
  id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  text: {
    allowNull: false,
    type: DataTypes.TEXT,
  },
  isRead: {
    allowNull: false,
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: "is_read",
  },
  status: {
    type: DataTypes.ENUM("success", "error", "message", "warning"),
    allowNull: false,
    defaultValue: "message",
  },
  owner: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: "id",
    },
  },
});


export default Notification