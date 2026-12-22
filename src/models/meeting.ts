import { DataTypes } from "sequelize";
import sequelize from "../util/db.js";
import User from "./user.js";

const Meeting = sequelize.define("meeting", {
  id: {
    allowNull: false,
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "test meeting",
  },
  description: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "test decription for your meeting",
  },
  owner: {
    type: DataTypes.INTEGER,
    references: {
      model: User,
      key: "id",
    },
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  hour: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  members: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM("pending", "started" , "ended"),
    allowNull: false,
    defaultValue: "pending"
  }
});

export default Meeting