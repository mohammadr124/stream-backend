import { Router } from "express";
import { createCode, verifyCode } from "../controller/otpController.js";
import { body } from "express-validator";
import { isValidBody } from "../util/func.js";
const otpRouter = Router();

otpRouter.post(
  "/send",
  body("email")
    .notEmpty()
    .withMessage("نشانی ایمیل شما برای ارسال کد 6 رقمی الزامی است")
    .bail()
    .isEmail()
    .withMessage("نشانی ایمیل ارسال شده معتبر نیست!")
    .bail(),
  isValidBody,
  createCode,
);

otpRouter.post(
  "/verify",
  body("email")
    .notEmpty()
    .withMessage("نشانی ایمیل شما برای ارسال کد 6 رقمی الزامی است")
    .bail()
    .isEmail()
    .withMessage("نشانی ایمیل ارسال شده معتبر نیست!")
    .bail(),
  body("code")
    .notEmpty()
    .withMessage("کد شش رقمی  شما برای تایید نشانی ایمیل الزامی است")
    .bail()
    .isLength({ min: 6, max: 6 })
    .withMessage("کد شما بایستی شش رقم باشد"),
  isValidBody,
  verifyCode
);

export default otpRouter;
