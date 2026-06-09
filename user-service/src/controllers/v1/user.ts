import type { Request, Response } from "express";

// Create mock users until the database is implemented
const mockUsers = [
  { id: 1, username: "bob", password: "sercurePass123", role: "admin" },
  { id: 2, username: "glimbus", password: "ilikepumpkins92", role: "admin" },
  { id: 3, username: "nelly", password: "DOGname!2", role: "admin" },
];

export default class UserController {
  // Public method to handle login requests
  login = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          responseCode: "INVALID_INPUT",
          message: "Username and password are required.",
        });
      }

      const user = mockUsers.find(
        (u) => u.username === username && u.password === password,
      );

      if (!user) {
        return res.status(401).json({
          responseCode: "UNAUTHORIZED",
          message: "Invalid Username or Password",
        });
      }

      // Mock jwt for testing purposes
      const token = "mock_jwt_" + user.id;

      res.status(200).json({
        responseCode: "SUCCESS",
        message: "Login successful",
        result: {
          token,
          user: { id: user.id, username: user.username, role: user.role },
        },
      });
    } catch (error) {
      console.error(error);
    }
  };
}
