import type { Request } from "express";
import bcrypt from "bcrypt";
import * as userQ from '../../database/queries/users.js';


import jwt from 'jsonwebtoken';
// import  UserHelper from "../../service/user";

export default class UserController {
  async auth(req: Request) {
    try {
      const { username, password } = req.body; // request body username and password
      const user = await login(username,password); // call login function
      const token = user?.token || "" // fetch token
      return {
        statusCode: 200,
        message: "Login successful",
        result: {
          token,
          user: { id: user.id, username: user.username },
        },
      };

    } catch (error: any) {
      return {
        statusCode: 401,
        message: error.message || "Authentication failed",
        result: null
      };
    }
  }
}


async function login(username: string, password: string): Promise<{ token: string; id: number; username: string }> {
  try {
    const user = await userQ.findOne({ username }); // find the user row from the db using username
    if (!user) { // if the user is not present throw error
      throw new Error('Invalid username or password');
    }

    // compare the hashed passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // if the passwords don't match throw error
    if (!isPasswordValid) {
      throw new Error('Invalid username or password');
    }

    // if the password matches create token data
    const tokenData = {
      id: user.id,
      username: user.username,
    };

    // fetch the secret from the env
    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
      throw new Error('JWT_SECRET is not defined');
    }

    // generate and return token
    const token = jwt.sign(tokenData, secretKey, {
      expiresIn: "24h",
    });

    return {
      token,
      id: user.id,
      username: user.username,
    };
  } catch (error) {
    throw error;
  }
}
