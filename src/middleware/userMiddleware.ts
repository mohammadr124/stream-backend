import type { NextFunction, Request, Response } from "express";
import { verifyTokenFunc } from "../util/token.js";

export const hasAccessToken = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { email } = req.body;
  const accessToken = req.cookies.access_token;

  if (!accessToken) {
    return res.status(403).json({
      success: false,
      title: "عدم دسترسی ",
      messages: "برای دسترسی شما بایستی نشانی ایمیل خود را تایید کنید",
    });
  }

  const info: any = verifyTokenFunc(accessToken);

  if (info.email !== email || !info) {
    return res.status(403).json({
      success: false,
      title: "عدم دسترسی",
      messages: "نشانی ایمیل ارسال شده با نشانی ایمیل تایید شده متفاوت است",
    });
  }

  next();
};

export const hasAuthToken = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authToken = req.cookies.auth_token;
  if (authToken) {
    return res.status(403).json({
      success: false,
      title: "عدم دسترسی",
      messages:
        "شما در حال حاضر بر روی اکانت خود هستید و به این قابلیت دسترسی ندارید",
    });
  }

  next();
};

export const islogin = (req: Request, res: Response, next: NextFunction) => {
  const authToken = req.cookies.auth_token;
  if (!authToken) {
    return res.status(401).json({
      success: false,
      title: "عدم دسترسی",
      messages: "درخواست نامعتبر،ابتدا وارد حساب کاربری خود شوید",
    });
  }

  next();
};
