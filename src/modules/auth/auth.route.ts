import { Router, type NextFunction } from "express";
import { AuthController } from "./auth.controller.js";
import type { Request, Response } from "express";
import auth from "../../middleware/auth.js";
import { USER_ROLE } from "../../types/index.js";


const AuthRoute = Router();

AuthRoute.post("/login", AuthController.loginUser);

AuthRoute.post("/register", AuthController.createUser);

AuthRoute.get(
  "/users",
  auth(USER_ROLE.admin, USER_ROLE.agent),
  AuthController.getAllUsers,
);

AuthRoute.get("/users/:id", AuthController.getUserById);

AuthRoute.put("/users/:id", AuthController.updateUser);

AuthRoute.delete("/users/:id", AuthController.deleteUser);


AuthRoute.post("/refresh-token", AuthController.refreshToken);

export default AuthRoute;
