import type { Request, Response } from "express";
import { connectTodb } from "../util/db.js";
import { log } from "node:console";
import Meeting from "../models/meeting.js";
import Notification from "../models/notification.js";
import { io } from "../server.js";
import { Sequelize, Op } from "sequelize";

type Meeting = {
  id: number;
  title: string;
  description: string;
  owner: number;
  hour: Date | number | string;
  members: number[];
  status: "pending" | "started" | "ended";
  createdAt: Date | number | string;
  updatedAt: Date | number | string;
};

export const createMeeting = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const { title, description, hour } = req.body;
    const members: number[] = req.body.members;
    const { userId, name, lastName } = res.locals;

    const ownerIndex = members.findIndex((user: number) => user === userId);

    if (ownerIndex === -1) {
      members.push(userId);
    }

    const now = Date.now();
    const userDate = new Date(hour).getTime();

    if (userDate < now) {
      return res.status(400).json({
        success: false,
        title: "درخواست نامعتبر به سرور",
        messages: "زمان برگزاری جلسه نمی‌ تواند در گذشته باشد.",
      });
    }

    const meeting = await Meeting.create({
      title,
      description,
      owner: userId,
      hour,
      members,
    });

    await meeting.save();

    const ownerNotif = await Notification.create({
      title: "جلسه با موفقیت ایجاد شد",
      text: "جلسه شما با موفقیت ثبت شد و دعوت‌نامه برای اعضای انتخاب‌شده ارسال گردید",
      status: "success",
      owner: userId,
      isRead: true,
    });

    await ownerNotif.save();

    io.of("/notification")
      .to(`user:${userId}`)
      .emit("receive-notif", ownerNotif);

    // log("members notifs =>", members)

    members.forEach((member) => {
      io.of("/meeting").to(`user:${member}`).emit("receive-meeting", meeting);
    });

    members.splice(ownerIndex, 1);

    const text = `شما توسط ${name} ${lastName} در تاریخ ${new Intl.DateTimeFormat(
      "fa-IR",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      },
    ).format(
      new Date(hour),
    )} در ساعت ${new Date(hour).getHours()}:${new Date(hour).getMinutes()} به جلسه دعوت شدید`;

    const notifTitle = "یک دعوت تازه برای شما!";

    await Promise.all(
      members.map(async (member) => {
        const membersNotif = await Notification.create({
          title: notifTitle,
          text,
          owner: member,
        });
        await membersNotif.save();
        io.of("/notification")
          .to(`user:${member}`)
          .emit("receive-notif", membersNotif);
      }),
    );

    return res.status(201).json({
      success: true,
      title: "جلسه شما با موفقیت ثبت شد",
      messages: ["دعوت‌ نامه جلسه برای اعضای انتخاب‌ شده ارسال شد."],
    });
  } catch (err) {
    log("err in crete meeting api ==>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};

export const getMyMeetingFunc = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const { id, timing } = req.query;
    const { userId } = res.locals;

    if (!id) {
      return res.status(400).json({
        success: false,
        title: "شناسه نامعتبر",
        messages: "ارسال شناسه الزامی است.",
      });
    }

    if (isNaN(+id)) {
      return res.status(400).json({
        success: false,
        title: "شناسه نامعتبر",
        messages: "شناسه باید یک مقدار عددی معتبر باشد.",
      });
    }

    const dataCount = 30;
    const skip = (+id - 1) * dataCount;

    const data = await Meeting.findAll({
      where: Sequelize.where(
        Sequelize.fn(
          "JSON_CONTAINS",
          Sequelize.col("members"),
          JSON.stringify(userId),
        ),
        1,
      ),
      limit: dataCount,
      offset: skip,
      order: [["hour", "ASC"]],
    });

    const myMeetings = data.map((item) => item.toJSON()) as Meeting[];

    let finalData;

    switch (timing) {
      case "past":
        finalData = myMeetings.filter((item) => {
          item.hour = new Date(item.hour).getTime();
          return item.hour < Date.now();
        });
        break;
      case "now":
        finalData = myMeetings.filter((item) => {
          item.hour = new Date(item.hour).getTime();
          return item.hour >= Date.now();
        });
        break;
      default:
        finalData = myMeetings;
    }

    res.json(finalData);
  } catch (err) {
    log("error in get my meeting ===>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};

export const getMeetingsByDay = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const { time } = req.query;
    const userId = res.locals.userId;

    let day;

    if (time) {
      if (isNaN(+time)) {
        return res.status(400).json({
          success: false,
          title: "دررخواست نامعتبر",
          messages: "زمان وارد شده معتبر نیست.",
        });
      }

      day = new Date(Number(time));
    } else {
      day = new Date();
    }

    const dayMeeting = await Meeting.findAll({
      where: {
        owner: Sequelize.where(
          Sequelize.fn(
            "JSON_CONTAINS",
            Sequelize.col("members"),
            JSON.stringify(userId),
          ),
          1,
        ),
        [Op.and]: [
          Sequelize.where(
            Sequelize.fn("DATE", Sequelize.col("hour")),
            day.toISOString().slice(0, 10),
          ),
        ],
      },
      order: [["hour", "ASC"]],
    });

    res.json(dayMeeting);
  } catch (err) {
    log("error in get day ===>", err);
    return res.status(500).json({
      success: false,
      title: "خطای سرور ",
      messages: "سرور با مشکل روبه رو شده مدتی بعد تلاش نمایید",
    });
  }
};
