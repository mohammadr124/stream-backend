import type { Request, Response } from "express";
import { connectTodb } from "../util/db.js";
import { log } from "node:console";
import User from "../models/user.js";
import { createHashPasswprd, verifyPassword } from "../util/password.js";
import { createAuthToken, verifyTokenFunc } from "../util/token.js";

const chars = "abcdefgijklmnopqrstuvwxyz";
const nums = "1234567890";

export const registerFunc = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const { name, lastName, password, email } = req.body;
    const user = await User.findOne({
      where: {
        email,
      },
    });

    if (user) {
      return res.status(404).json({
        success: false,
        title: "عدم دسترسی",
        messages:
          "نشانی ایمیل نا معتبر، کاربری با این نشانی ایمیل از قبل وجود دارد",
      });
    }

    const hashPassword = await createHashPasswprd(password);
    const authToken = createAuthToken(email);

    res.cookie("auth_token", authToken, {
      maxAge: 1000 * 60 * 60 * 24 * 7,
      path: "/",
      httpOnly: true,
      sameSite: "strict",
    });

    let word1 = "";
    let word2 = "";
    let num = "";

    for (let i = 0; i < 4; i++) {
      const index1 = Math.floor(Math.random() * chars.length);
      const index2 = Math.floor(Math.random() * chars.length);
      const numberIndex = Math.floor(Math.random() * nums.length);
      word1 += chars[index1];
      word2 += chars[index2];
      num += nums[numberIndex];
    }

    const chatId = `${word1}-${word2}-${num}`;
    await User.create({
      name,
      lastName,
      password: hashPassword,
      email,
      userRoomId: chatId,
    });

    return res.status(201).json({
      success: true,
      title: "ثبت نام با موفقیت انجام شد",
      messages: "ثبت نام با موفقیت انجام شد",
    });
  } catch (err) {
    log("err in register api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};

export const loginFunc = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const { email, password } = req.body;

    const user = (await User.findOne({
      where: { email },
    })) as any;

    if (!user) {
      return res.status(404).json({
        success: false,
        title: "اطلاعات ارسال شده تامعتبر اسا",
        messages:
          "کاربری با این اطلاعات  یافت نشد با نشانی ایمیل دیگری تلاش نمایید",
      });
    }

    const passwordValidationResult = await verifyPassword(
      password,
      user.password,
    );

    log(passwordValidationResult);

    if (!passwordValidationResult) {
      return res.status(403).json({
        success: false,
        title: "اطلاعات ارسال شده تامعتبر اسا",
        messages: "نشانی ایمیل یا کلمه عبور اشتباه است",
      });
    }

    const authToken = createAuthToken(user.email);
    res.cookie("auth_token", authToken, {
      path: "/",
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7,
      sameSite: "strict",
    });

    return res.json({
      success: true,
      title: "با موفقیت وارد حساب خود شدید",
      messages: "شما با نوفقیت وارد حساب کاربری خود شدید",
    });
  } catch (err) {
    log("err in login api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};

export const logOutFunc = (req: Request, res: Response) => {
  res.cookie("auth_token", "", {
    maxAge: 0,
    path: "/",
    httpOnly: true,
    sameSite: "strict",
  });

  return res.json({
    success: true,
    title: "با موفقیت از حساب خود خارج شدید",
    messages: "خروچ از حسابموفقیت آمیز بود",
  });
};

export const getMeFunc = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const authaToken = req.cookies.auth_token;

    const info: any = verifyTokenFunc(authaToken);

    if (!info) {
      return res.status(401).json({
        success: false,
        title: "عدم دسترسی",
        messages: "درخواست نامعتبر،ابتدا وارد حساب کاربری خود شوید",
      });
    }

    const user = await User.findOne({
      where: {
        email: info.email,
      },
      attributes: [
        "name",
        "lastName",
        "id",
        "userRoomId",
        "email",
        "avatar",
        "baner",
        "createdAt"
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        title: "اطلاعاتی یافت نشد",
        messages: "کاربری با این اطلاعات یافت نشد",
      });
    }

    return res.json(user);
  } catch (err) {
    log("err in get me api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const { email, password } = req.body;

    const user = (await User.findOne({
      where: { email },
    })) as any;

    if (!user) {
      return res.status(404).json({
        success: false,
        title: "اطلاعات ارسال شده تامعتبر است",
        messages:
          "کاربری با این اطلاعات  یافت نشد با نشانی ایمیل دیگری تلاش نمایید",
      });
    }

    const hashPassword = await createHashPasswprd(password);
    user.password = hashPassword;

    await user.save();

    return res.status(200).json({
      success: true,
      title: "اطلاعات شما بروز شد",
      messages: "کاربر گرامی کلمه عبور شما با موفقیت بروز شد",
    });
  } catch (err) {
    log("err in update password api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};

export const getOneUser = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const roomId = req.params.roomId;

    if (!roomId) {
      return res.status(400).json({
        success: false,
        title: "اطلاعات ارسال شده معتبر نیست",
        messages: "شناسه کاربر برای بافتن آن الزامی است",
      });
    }

    if (!/^[a-z]{4}-[a-z]{4}-\d{4}$/.test(roomId.toString())) {
      return res.status(400).json({
        success: false,
        title: "اطلاعات ارسال شده معتبر نیست",
        messages: "شناسه کاربر ارسال شده معتبر نیست",
      });
    }

    const user = await User.findOne({
      where: { userRoomId: roomId },
      attributes: ["name", "lastName", "id", "avatar", "email"],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        title: "اطلاعات ارسال شده نامعتبر است",
        messages: "کاربری با این شناسه یافت نشد",
      });
    }

    return res.json(user);
  } catch (err) {
    log("err in get one user api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};
