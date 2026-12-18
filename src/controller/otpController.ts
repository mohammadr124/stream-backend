import nodemailer from "nodemailer";
import type { Request, Response } from "express";
import { log } from "node:console";
import Otp from "../models/otp.js";
import { Op } from "sequelize";
import { connectTodb } from "../util/db.js";
import { createAccessToken } from "../util/token.js";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

type OtpCode = {
  code: string;
  exptime: Date;
};

const numbers = "1234567890";

export const createCode = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    let code = "";
    const { email } = req.body;

    for (let i = 0; i < 6; i++) {
      const randomIndex = Math.floor(Math.random() * numbers.length);
      code += numbers[randomIndex];
    }

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: email,
      subject: "به جمع ما خوش آمدید",
      html: `
      <!DOCTYPE html>
        <html lang="fa" dir="rtl">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>کد تأیید Vista</title>
        </head>

        <body style="margin:0; padding:0; background-color:#f1f1ed; font-family:Tahoma, Arial, sans-serif; direction:rtl;">

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
            style="background-color:#f1f1ed; padding:40px 15px;">
            <tr>
              <td align="center">

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
                  style="max-width:480px; background-color:#ffffff; border:1px solid #e8e6df; border-radius:20px; overflow:hidden;">

                  <!-- Header -->
                  <tr>
                    <td style="padding:30px 35px 20px; text-align:center;">

                      <div style="display:inline-block; background-color:#25251f; color:#d9e7b5; padding:10px 18px; border-radius:12px; font-size:20px; font-weight:bold; letter-spacing:1px;">
                        meetly
                      </div>

                      <h1 style="margin:25px 0 8px; color:#25251f; font-size:23px;">
                        تأیید آدرس ایمیل
                      </h1>

                      <p style="margin:0; color:#85847c; font-size:13px; line-height:2;">
                        خوشحالیم که Vista رو برای ارتباطاتت انتخاب کردی.
                        برای ادامه، کد زیر رو وارد کن.
                      </p>

                    </td>
                  </tr>

                  <!-- OTP -->
                  <tr>
                    <td style="padding:15px 35px 25px;">

                      <div style="background-color:#f7f8f2; border:1px dashed #c9d4ad; border-radius:16px; padding:25px 15px; text-align:center;">

                        <p style="margin:0 0 15px; color:#77776f; font-size:13px;">
                          کد تأیید شما
                        </p>

                        <div dir="ltr"
                          style="font-size:34px; font-weight:bold; letter-spacing:10px; color:#25251f;">
                          ${code}
                        </div>

                        <p style="margin:17px 0 0; color:#85847c; font-size:12px;">
                          این کد تا <strong style="color:#25251f;">۲ دقیقه</strong> معتبر است.
                        </p>

                      </div>

                    </td>
                  </tr>

                  <!-- Security notice -->
                  <tr>
                    <td style="padding:0 35px 30px;">

                      <div style="background-color:#faf9f6; border-radius:12px; padding:15px;">
                        <p style="margin:0; color:#77776f; font-size:12px; line-height:2.2;">
                          <strong style="color:#25251f;">نکته امنیتی:</strong>
                          این کد را در اختیار هیچ‌کس قرار ندهید.
                          اگر شما درخواست تأیید نداده‌اید، این ایمیل را نادیده بگیرید.
                        </p>
                      </div>

                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color:#25251f; padding:22px 25px; text-align:center;">

                      <p style="margin:0 0 8px; color:#d9e7b5; font-size:14px; font-weight:bold;">
                        Vista
                      </p>

                      <p style="margin:0; color:#aaa99f; font-size:11px; line-height:2;">
                        این ایمیل به‌صورت خودکار ارسال شده است.
                        لطفاً به آن پاسخ ندهید.
                      </p>

                      <p style="margin:12px 0 0; color:#77776f; font-size:10px;">
                        © ${new Intl.DateTimeFormat("fa-IR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                        }).format(Date.now())}
                      </p>

                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>

      `,
    });

    const now = Date.now();
    const expTime = 1000 * 60 * 2 + now;

    await Otp.create({
      code,
      email,
      expTime,
    });

    return res.status(201).json({
      success: true,
      title: "کد شما ارسال شد",
      messages: "کد 6 رقمی با موفقیت به نشانی ایمیل شما ارسال شد",
    });
  } catch (err) {
    log("err in create otp code api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};

export const verifyCode = async (req: Request, res: Response) => {
  await connectTodb();

  try {
    const { code, email } = req.body;
    const otp = (await Otp.findOne({
      where: {
        [Op.and]: {
          code: code,
          email: email,
        },
      },
      attributes: ["code", "expTime"],
    })) as any;

    if (!otp) {
      return res.status(404).json({
        success: false,
        title: "اطلاعاتی با این شناسه یافت نشد",
        messages: "کد شش رقمی یافت نشد، کد صحیح را وارد نمایید",
      });
    }

    const now = Date.now();

    if (otp.expTime < now) {
      return res.status(410).json({
        success: false,
        title: "کد شش رقمی نامعتبر",
        messages: "کد شش رقمی شما منقضی شده مجددا کد را درخواست نمایید",
      });
    }

    if (code !== otp.code) {
      return res.status(410).json({
        success: false,
        title: "کد شش رقمی نامعتبر",
        messages: "کد شش رقمی وارد شده صحیح نمی باشد کد صحیح را وارد نمایید",
      });
    }

    const accessToken = createAccessToken(email)

    res.cookie("access_token", accessToken, {
      httpOnly: true,
      path: "/",
      maxAge: 2*60*1000,
      sameSite: "strict"
    })

    res.status(200).json({
      success: true,
      title: "نشانی ایمیل تایید شد",
      messages: "نشانی ایمیل شما با موفقیت تایید شد",
    });
  } catch (err) {
    log("err in verify code api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};
