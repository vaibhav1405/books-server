import express, { Request, Response } from "express";
import { fetchBooks } from "../services/bookService";
 

const userRouter = express.Router();
userRouter.get("/", (req: Request, res: Response) => {
  res.status(200).json({ message: "server is running" });
});
// ✅ Health check
userRouter.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
});

// ✅ Ping (simple connectivity check)
userRouter.get("/ping", (req: Request, res: Response) => {
  res.status(200).send("pong");
});

// ✅ Admin route (dummy for now)
userRouter.get("/admin", (req: Request, res: Response) => {
  // In real-world: verify JWT / session before allowing access
  res.status(200).send("Admin route accessed");
});

userRouter.get("/list", async (req: Request, res: Response) => {
  try {
    const { query = "", page = "1", limit = "10" } = req.query;
    const bookResults = await fetchBooks(
      query as string,
      parseInt(page as string, 10),
      parseInt(limit as string, 10)
    );

    res.status(200).json({
      success: true,
      count: bookResults.length,
      data: bookResults,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching books",
      error: (error as Error).message,
    });
  }
});



export default userRouter;
