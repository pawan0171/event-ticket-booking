
import { Request, Response, NextFunction } from "express";

export const authorizeAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const user = res.locals.user;

  if (!user || user.role !== "admin") {
    res.status(403).json({
      message: "Admin access required"
    });
    return;
  }

  next();
};
