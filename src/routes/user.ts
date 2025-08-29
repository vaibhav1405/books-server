import express, { Request, Response } from 'express';
const userRouter = express.Router();

// ✅ User's saved books to read later
userRouter.get("/bucket", (req: Request, res: Response) => {
    res.status(200).send("User's bucket list (saved books)");
});

// ✅ User's browsing/reading history
userRouter.get("/history", (req: Request, res: Response) => {
    res.status(200).send("User's history (previously seen books)");
});

export default userRouter;
