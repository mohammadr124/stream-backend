import { Router } from "express";
import { body } from "express-validator";
import { isValidBody } from "../util/func.js";
import { hasAccessToken, hasAuthToken, islogin } from "../middleware/userMiddleware.js";
import { changePassword, getMeFunc, getOneUser, loginFunc, logOutFunc, registerFunc } from "../controller/userConrtller.js";
const userRouter = Router();

userRouter.post(
  "/register",
  body("name")
    .notEmpty()
    .withMessage("نام شما یک فیلد اجباری است")
    .bail()
    .isLength({ min: 3 })
    .withMessage("نام شما حداقل بایستی از سه حرف تشکل شده باشد"),
  body("lastName")
    .notEmpty()
    .withMessage("نام حانوادگی شما یک فیلد اجباری است")
    .bail()
    .isLength({ min: 3 })
    .withMessage("نام خانوادگی شما حداقل بایستی از سه حرف تشکل شده باشد"),
  body("password")
    .notEmpty()
    .withMessage("کلمه ی عبور شما یک فیلد اجباری است")
    .bail()
    .isLength({ min: 8 })
    .withMessage("کلمه ی عبور شما حداقل بایستی از 8 کاراکتر تشکیل شده باشد"),
  body("email")
    .notEmpty()
    .withMessage("نشانی ایمیل برای ثبت نام اجباری است")
    .bail()
    .isEmail()
    .withMessage("نشانی ایمیل ارساب شده نامعتبر است"),
  isValidBody,
  hasAuthToken,
  hasAccessToken,
  registerFunc
);

userRouter.post("/login",  
  body("password")
    .notEmpty()
    .withMessage("کلمه ی عبور شما یک فیلد اجباری است")
    .bail()
    .isLength({ min: 8 })
    .withMessage("کلمه ی عبور شما حداقل بایستی از 8 کاراکتر تشکیل شده باشد"),
  body("email")
    .notEmpty()
    .withMessage("نشانی ایمیل برای ورود به حساب کاربری اجباری است")
    .bail()
    .isEmail()
    .withMessage("نشانی ایمیل ارساب شده نامعتبر است"),
  isValidBody,
  hasAuthToken,
  loginFunc
)

userRouter.post("/log-out", islogin, logOutFunc)
userRouter.get("/get-me", islogin, getMeFunc)
userRouter.put(
  "/change-password",
  body("email")
    .notEmpty()
    .withMessage("نشانی ایمیل برای تغییر رمز عبور اجباری است")
    .bail()
    .isEmail()
    .withMessage("نشانی ایمیل ارسال شده نامعتبر است"),
  body("password")
    .notEmpty()
    .withMessage("کلمه ی عبور شما یک فیلد اجباری است")
    .bail()
    .isLength({ min: 8 })
    .withMessage("کلمه ی عبور شما حداقل بایستی از 8 کاراکتر تشکیل شده باشد"),
  isValidBody,
  hasAccessToken,
  changePassword
);

userRouter.get("/get-one/:roomId",
  islogin,
  getOneUser
)

export default userRouter;
