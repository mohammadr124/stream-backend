import { log } from "node:console";
import { Sequelize } from "sequelize";
let isConnected = false;

const sequelize = new Sequelize({
  host: "localhost",
  username: "root",
  password: "",
  database: "meetly",
  dialect: "mysql",
  logging: false
});

export const connectTodb = async () => {
  if (isConnected) return
  try {
    await sequelize.authenticate();
    await sequelize.sync({alter: true})
    log("connect to db was successfuly");
    isConnected = true;
  } catch (err) {
    log("error in connect to database =>", err);
  }
};

export default sequelize;
