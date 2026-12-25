import { log } from "node:console";
import { Sequelize } from "sequelize";
let isConnected = false;

const sequelize = new Sequelize({
  host: "gateway01.ap-northeast-1.prod.aws.tidbcloud.com",
  port: 4000,
  username: "4UsmAgLMSu7bhrD.root",
  password: "Q7xF1XaouPcBePBD",
  database: "vista",
  dialect: "mysql",
  dialectOptions: {
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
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
