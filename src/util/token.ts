import jwt from "jsonwebtoken";
import { log } from "node:console";

export const createAccessToken = (email: string) => {
  const token = jwt.sign(
    { email },
    process.env.SECRET_KEY ? process.env.SECRET_KEY : "",
    {
      expiresIn: "2m",
    },
  );
  return token;
};

export const verifyTokenFunc = (token: string) => {
  try {
    const info = jwt.verify(
      token,
      process.env.SECRET_KEY ? process.env.SECRET_KEY : "",
    );
    return info;
  } catch (err) {
    log("error in verify token");
  }
};

export const createAuthToken = (email: string) => {
  const token = jwt.sign(
    { email },
    process.env.SECRET_KEY ? process.env.SECRET_KEY : "",
    {
      expiresIn: "7d",
    },
  );
  return token;
};
