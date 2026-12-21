import type { NextFunction, Request, Response } from "express";
import { verifyTokenFunc } from "../util/token.js";
import { connectTodb } from "../util/db.js";
import User from "../models/user.js";
import { log } from "node:console";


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

export const islogin = async (req: Request, res: Response, next: NextFunction) => {
  await connectTodb();
  try {
    const authToken = req.cookies.auth_token;
    if (!authToken) {
      return res.status(401).json({
        success: false,
        title: "عدم دسترسی",
        messages: "درخواست نامعتبر،ابتدا وارد حساب کاربری خود شوید",
      });
    }
    const tokenInfo: any = verifyTokenFunc(authToken);

    if (!authToken || !tokenInfo.email) {
      return res.status(401).json({
        success: false,
        title: "عدم دسترسی",
        messages: "درخواست نامعتبر،ابتدا وارد حساب کاربری خود شوید",
      });
    }

    const user = await User.findOne({
      where: { email: tokenInfo.email },
    }) as any

    if (!user) {
      return res.status(404).json({
        success: false,
        title: "اطلاعات ارسال شده نامعتبر است",
        messages: "کاربری با این مشخصات یافت نشد",
      });
    }

    res.locals.userId = user.id
    res.locals.name = user.name
    res.locals.lastName = user.lastName
    next();
  } catch (err) {
    log("err in is login middleware ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};
