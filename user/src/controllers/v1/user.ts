import type { Request } from "express";

// Create mock users until the database is implemented
const mockUsers = [
  { id: 1, username: "bob", password: "sercurePass123", role: "admin" },
  { id: 2, username: "glimbus", password: "ilikepumpkins92", role: "admin" },
  { id: 3, username: "nelly", password: "DOGname!2", role: "admin" },
];

export default class UserController {
  async auth(req: Request) {
    const { username, password } = req.body;

    if (!username || !password) {
      return {
        statusCode: 400,
        message: "Username and password are required.",
        result: null,
      };
    }

    const user = mockUsers.find(
      (u) => u.username === username && u.password === password,
    );

    if (!user) {
      return {
        statusCode: 401,
        message: "Invalid Username or Password",
        result: null,
      };
    }

    // mock token - can be replaced once we have the db up
    const token = "mock_jwt_" + user.id;

    return {
      statusCode: 200,
      message: "Login successful",
      result: {
        token,
        user: { id: user.id, username: user.username, role: user.role },
      },
    };
  }
}
