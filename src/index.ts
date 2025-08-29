import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import bookRouter from './routes/book';
import userRouter from './routes/user';
import mainRouter from './routes/main';
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use("/",mainRouter)
app.use("/books", bookRouter)
app.use("/user", userRouter);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});


process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
