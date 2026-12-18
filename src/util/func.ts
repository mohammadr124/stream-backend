import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

export const isValidBody = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array();
    return res.status(400).json({
      success: false,
      title: "درخواست نامعتبر به سرور",
      messages: errors,
    });
  }

  next()
};
