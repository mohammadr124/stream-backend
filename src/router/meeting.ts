import { Router } from "express";
import { islogin } from "../middleware/userMiddleware.js";
import { body } from "express-validator";
import { isValidBody } from "../util/func.js";
import {
  createMeeting,
  getMeetingsByDay,
  getMyMeetingFunc,
  startMeetingFunc,
} from "../controller/meetingCotroller.js";
import { hasAccessForCreateMeeting, hasAccessStartMeeting } from "../middleware/meetingMiddleware.js";
// import {  } from "../middleware/meetingMiddleware.js";

const meetingRouter = Router();

meetingRouter.post(
  "/create",
  body("title")
    .trim()
    .notEmpty()
    .withMessage("عنوان جلسه برای ثبت یک جلسه الزامی است")
    .bail(),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("توضیحات جلسه برای ثبت یک جلسه الزامی است")
    .bail()
    .stripLow(true),
  body("hour")
    .notEmpty()
    .withMessage("ساعت جلسه برای ثبت جلسه الزامی است")
    .isISO8601({ strict: true })
    .withMessage("ساعت جلسه ارسال شده معتبر نیست"),
  body("members")
    .isArray({ max: 5, min: 2 })
    .withMessage("جلسه حداقل باید از 2 کاربر و حداکثر 5 کاربر تشکیل شود"),
  isValidBody,
  islogin,
  hasAccessForCreateMeeting,
  createMeeting,
);

meetingRouter.get("/get-my-meeting", islogin, getMyMeetingFunc);
meetingRouter.get("/day", islogin, getMeetingsByDay);
meetingRouter.post(
  "/start-meeting",
  body("meetingId")
    .notEmpty()
    .withMessage("شناسه جلسه شما نباید خالی باشد")
    .bail()
    .isNumeric()
    .withMessage("شناسه شما بایستی عدد باشد"),
  isValidBody,
  islogin,
  hasAccessStartMeeting,
  startMeetingFunc
);

export default meetingRouter;
