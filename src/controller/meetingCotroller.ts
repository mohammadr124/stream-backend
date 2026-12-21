import type { Request, Response } from "express";
import { connectTodb } from "../util/db.js";
import { log } from "node:console";
import Meeting from "../models/meeting.js";
import Notification from "../models/notification.js"
import { io } from "../server.js";

export const createMeeting = async (req: Request, res: Response) => {
  await connectTodb();
  try {
    const { title, description, hour } = req.body;
    const members: number[] = req.body.members;
    const date: Date = req.body.date;
    const { userId, name, lastName } = res.locals;

    const ownerIndex = members.findIndex((user: number) => user === userId);

    if (ownerIndex === -1) {
      members.push(userId);
    }

    const now = Date.now();
    const userDate = new Date(date).getTime();

    if (userDate < now) {
      return res.status(400).json({
        success: false,
        title: "درخواست نامعتبر به سرور",
        messages: "زمان برگزاری جلسه نمی‌ تواند در گذشته باشد.",
      });
    }

    await Meeting.create({
      title,
      description,
      owner: userId,
      date,
      hour,
      members,
    });

    const ownerNotif = await Notification.create({
      title: "جلسه با موفقیت ایجاد شد",
      text: "جلسه شما با موفقیت ثبت شد و دعوت‌نامه برای اعضای انتخاب‌شده ارسال گردید",
      status: "success",
      members: [userId],
    });

    await ownerNotif.save();

    io.of("/notification")
      .to(`user:${userId}`)
      .emit("receive-notif", ownerNotif);

    members.splice(ownerIndex, 1);

    const text = `شما توسط ${name} ${lastName} در تاریخ ${new Intl.DateTimeFormat(
      "fa-IR",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      },
    ).format(
      new Date(date),
    )} در ساعت ${new Date(hour).getHours()}:${new Date(hour).getMinutes()} به جلسه دعوت شدید`;

    const notifTitle = "یک دعوت تازه برای شما!";

    const membersNotif = await Notification.create({
      title: notifTitle,
      text,
      members: members,
    });

    await membersNotif.save();

    members.forEach((member) => {
      io.of("/notification")
        .to(`user:${member}`)
        .emit("receive-notif", membersNotif);
    });

    return res.status(201).json({
      success: true,
      title: "جلسه شما با موفقیت ثبت شد",
      messages: ["دعوت‌نامه جلسه برای اعضای انتخاب‌شده ارسال شد."],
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
