import { Router } from "express";
import { profileController } from "./profile.controller.js";

const profileRoute = Router();

profileRoute.post('/', profileController.createProfile)

profileRoute.get('/', profileController.getAllProfiles)

export const ProfileRoute = profileRoute;
