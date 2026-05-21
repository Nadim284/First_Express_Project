import type { Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import sendResponse from "../../utility/sendResponse.js";

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await AuthService.loginUserIntoDB(req.body);

    const { refreshToken } = result;

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // In production -> True
      sameSite: "lax",
    });

    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      data: result,
    });
  } catch (error: any) {
    const status = error.message === "Invalid Credentials!" ? 401 : 500;
    const message =
      error.message === "Invalid Credentials!"
        ? "Invalid email or password"
        : "Internal server error";

    res.status(status).json({
      success: false,
      message,
      error: error.message,
    });
  }
};

const createUser = async (req: Request, res: Response) => {
  try {
    const result = await AuthService.createUserFromDB(req.body);


    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User created successfully",
      user: result.rows[0],
    });

  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

const getAllUsers = async (req: Request, res: Response) => {
  try {
    const result = await AuthService.getAllUsersFromDB();
    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      users: result.rows,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const result = await AuthService.getUserByIdFromDB(id as string);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      user: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, password, age } = req.body;
  try {
    const result = await AuthService.updateUserFromDB(id as string, {
      name,
      email,
      password,
      age,
    });

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await AuthService.deleteUserFromDB(id as string);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      user: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// Refresh Token

const refreshToken = async (req: Request, res: Response) => {
  

    try {
      const result = await AuthService.generateRefreshToken(req.cookies.refreshToken);

      res.status(200).json({
      success: true,
      message: "Access token generated successfully",
      data: result,
    });
  } catch (error: any) {
    const status = error.message === "Invalid Credentials!" ? 401 : 500;
    const message =
      error.message === "Invalid Credentials!"
        ? "Invalid email or password"
        : "Internal server error";

    res.status(status).json({
      success: false,
      message,
      error: error.message,
    });
  }

};

export const AuthController = {
  loginUser,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  refreshToken
};
