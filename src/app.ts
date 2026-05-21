import express, {
  Router,
  type Application,
  type Request,
  type Response,
} from "express";

// import { initDB, pool } from './db/index.js'
import { ProfileRoute } from "./modules/profile/profile.route.js";
import AuthRoute from "./modules/auth/auth.route.js";
import fs from "fs";
import logger from "./middleware/logger.js";
import CookieParser from "cookie-parser";
import cors from "cors";
import globalErrorHandler from "./middleware/globalErrorHandler.js";

const app: Application = express();

app.use(CookieParser());

// Use CORS
app.use(
  cors({
    origin: "http://localhost:5000",
  }),
);

app.use(express.json()); //This is a middle ware that is used to parse the incoming requests with JSON payloads.

app.use(logger);

app.get("/", (req: Request, res: Response) => {
  //   res.send('Hello World!')

  res.status(200).json({ message: "Successfully connected to the server" });
});

app.use("/api/profiles", ProfileRoute);

app.use("/api/auth", AuthRoute);

// Global Error Handling Middleware
app.use(globalErrorHandler);

export default app;
