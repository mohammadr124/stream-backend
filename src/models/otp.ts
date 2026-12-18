import { DataTypes } from "sequelize";
import sequelize from "../util/db.js";

const Otp = sequelize.define("otp", {
  code: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  expTime: {
    field: "exp_time",
    type: DataTypes.BIGINT,
    allowNull: false,
  },
});

export default Otp