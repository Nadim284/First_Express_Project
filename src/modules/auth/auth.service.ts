import { pool } from "../../db/index.js";
import bcrypt from "bcrypt";
import config from "../../config/index.js";
import jwt from "jsonwebtoken";
import type { IUser } from "./auth.interface.js";

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;
  // 1. Check if the user exists -> Done
  // 2. Compare the password -> Done
  //3. Generate Token -> Done

  // 1. Check if the user exists
  const userData = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
    `,
    [email],
  );

  if (userData.rows.length === 0) {
    throw new Error("Invalid Credentials!");
  }

  // 2. Compare the password -> Done
  const user = userData.rows[0];
  const matchPassword = await bcrypt.compare(password, user.password);

  if (!matchPassword) {
    throw new Error("Invalid Credentials!");
  }

  // Genarate Token
  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.accessToken_expiresIn,
  });

  const refreshToken = jwt.sign(jwtPayload, config.refresh_secret, {
    expiresIn: config.refreshToken_expiresIn,
  });

  return {
    accessToken,
    refreshToken,
  };
};

const createUserFromDB = async (payload: IUser) => {
  const { name, email, password, age, role } = payload;
  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, age, role) VALUES ($1, $2, $3, $4, COALESCE($5, 'user')) RETURNING *`,
    [name, email, hashedPassword, age, role],
  );

  return result;
};

const getAllUsersFromDB = async () => {
  const result = await pool.query(`SELECT * FROM users`);
  return result;
};

const getUserByIdFromDB = async (id: string) => {
  const result = await pool.query(`SELECT * FROM users WHERE id = $1`, [id]);
  return result;
};

const updateUserFromDB = async (id: string, payload: IUser) => {
  const { name, email, password, age } = payload;
  const result = await pool.query(
    `UPDATE users SET name = $1, email = $2, password = $3, age = $4 WHERE id = $5 RETURNING *`,
    [name, email, password, age, id],
  );
  return result;
};

const deleteUserFromDB = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM users WHERE id = $1 RETURNING *`,
    [id],
  );
  return result;
};

// Generate new access token using refresh token

const generateRefreshToken = async (token: string) => {
  // console.log("token : ", token);

  if (!token) {
    throw new Error("Unauthorized Access");
  }

  const decodedToken = jwt.verify(
    token,
    config.refresh_secret as string,
  ) as jwt.JwtPayload;

  const userData = await pool.query(` SELECT * FROM users WHERE email = $1 `, [
    decodedToken.email,
  ]);

  const user = userData.rows[0];

  if (userData.rows.length === 0) {
    throw new Error("User Not found");
  }

  if (!user?.is_active) {
    throw new Error("User is not active");
  }

  // Genarate Token
  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1d",
  });

  return { accessToken };
};

export const AuthService = {
  loginUserIntoDB,
  createUserFromDB,
  getAllUsersFromDB,
  getUserByIdFromDB,
  updateUserFromDB,
  deleteUserFromDB,
  generateRefreshToken,
};
