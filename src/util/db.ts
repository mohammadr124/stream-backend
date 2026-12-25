import { log } from "node:console";
import { Sequelize } from "sequelize";
let isConnected = false;

const sequelize = new Sequelize({
  host: "gateway01.ap-northeast-1.prod.aws.tidbcloud.com",
  port: 4000,
  username: process.env.TIDB_USER || "",
  password: process.env.TIDB_PASSWORD || "",
  database: process.env.TIDB_DATABASE || "",
  dialect: "mysql",
  dialectOptions: {
    ssl:
      process.env.TIDB_ENABLE_SSL === "true"
        ? {
            minVersion: "TLSv1.2",
            rejectUnauthorized: true,
          }
        : undefined,
  },

  logging: false,
});

export const connectTodb = async () => {
  if (isConnected) return;
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    log("connect to db was successfuly");
    isConnected = true;
  } catch (err) {
    log("error in connect to database =>", err);
  }
};

export default sequelize;
