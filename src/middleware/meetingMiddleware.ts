import type { Request, Response, NextFunction } from "express";
import { connectTodb } from "../util/db.js";
import { DATE, Op } from "sequelize";
import Meeting from "../models/meeting.js";
import { log } from "node:console";

type Meeting = {
  id: number;
  title: string;
  description: string;
  owner: number;
  hour: Date | number | string;
  members: number[];
  status: "pending" | "started" | "ended";
  createdAt: Date| number;
  updatedAt: Date| number;
};

export const hasAccessForCreateMeeting = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  await connectTodb();
  try {
    const { userId } = res.locals;
    const { hour } = req.body;

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const Tomorrow = new Date(now);
    Tomorrow.setDate(Tomorrow.getDate() + 1);

    const data = await Meeting.findAll({
      where: {
        [Op.and]: [
          { owner: userId },
          {
            createdAt: {
              [Op.gte]: now,
              [Op.lt]: Tomorrow,
            },
          },
        ],
      },
      order: [["hour", "ASC"]],
    });

    if (data.length > 5) {
      return res.status(400).json({
        success: false,
        title: "محدودیت ایجاد جلسه",
        messages: "شما مجاز به ایجاد بیش از ۵ جلسه در روز نیستید.",
      });
    }

    const meetings = data.map((item) => item.toJSON()) as Meeting[];

    const hours: number[] = meetings.map((item) => {
      item.hour = new Date(item.hour).getTime();
      return item.hour;
    });


    hours.push(new Date(hour).getTime());

    const sortedHours = hours.sort((a, b) => a - b);

    const hourIndex = sortedHours.findIndex(
      (item) => item === new Date(hour).getTime(),
    );

    const prevItem = sortedHours[hourIndex - 1];
    const nextItem = sortedHours[hourIndex + 1];
    const item = sortedHours[hourIndex];
    if (!item) return;
    
    if (prevItem) {
      log(
        " prev result  ========> ",
        hourIndex - prevItem < 1000 * 60 * 60 * 2,
      );
      if (item - prevItem < 1000 * 60 * 60 * 2) {
        return res.status(400).json({
          success: false,
          title: "محدودیت زمانی جلسه",
          messages: "فاصله زمانی بین جلسات باید حداقل ۲ ساعت باشد.",
        });
      }
    }

    if (nextItem) {
      if (nextItem - item < 1000 * 60 * 60 * 2) {
        return res.status(400).json({
          success: false,
          title: "محدودیت زمانی جلسه ",
          messages: "فاصله زمانی بین جلسات باید حداقل ۲ ساعت باشد.",
        });
      }
    }

    next();
  } catch (err) {
    console.error("Error in meeting middleware ===>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور",
      messages:
        "در پردازش درخواست مشکلی پیش آمد. لطفاً بعداً دوباره تلاش کنید.",
    });
  }
};
