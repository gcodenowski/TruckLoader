import type { Request } from "express";
import  UserHelper from "../../service/user";
// Create mock users until the database is implemented
const mockUsers = [
  { id: 1, username: "bob", password: "sercurePass123", role: "admin" },
  { id: 2, username: "glimbus", password: "ilikepumpkins92", role: "admin" },
  { id: 3, username: "nelly", password: "DOGname!2", role: "admin" },
];

export default class UserController {
  async auth(req: Request) {
    try {
      const { username, password } = req.body; // request body username and password
      const userHelper = new UserHelper(); //initialize user service helper
      const user = await userHelper.login(username,password); // call login function
      const token = user?.token || "" // fetch token
      return {
        message: "Login successful",
        result: {
          token,
          user: { id: user.id, username: user.username },
        },
      };

    } catch (error) {
      throw error
    }
  }
}
