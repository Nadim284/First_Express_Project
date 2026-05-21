import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/index.js";
import { pool } from "../db/index.js";
import type { ROLES } from "../types/index.js";

const auth = (...roles: ROLES[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      {
        console.log("roles : ", roles);

        const token = req.headers.authorization;

        // console.log("token : ", token);

        if (!token) {
          return res
            .status(401)
            .json({ success: false, message: "Unauthorized Access" });
        }

        const decodedToken = jwt.verify(
          token,
          config.jwt_secret as string,
        ) as jwt.JwtPayload;
        console.log("decodedToken : ", decodedToken);

        const userData = await pool.query(
          ` SELECT * FROM users WHERE email = $1 `,
          [decodedToken.email],
        );

        // console.log("userData : ", userData.rows[0]);

        const user = userData.rows[0];

        if (userData.rows.length === 0) {
          return res
            .status(404)
            .json({ success: false, message: "User Not found" });
        }

        if (!user?.is_active) {
          return res
            .status(403)
            .json({ success: false, message: "User     is not active" });
        }

        // console.log("userData : ", userData.rows[0]);

        if (roles.length && !roles.includes(user.role)) {
          return res
            .status(403)
            .json({ success: false, message: "Forbidden Access..." });
        }

        req.user = decodedToken;

        next();
      }
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
