

import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import bodyParser from 'body-parser';
import cors from 'cors';
import cookieParser from "cookie-parser";
import morgan from 'morgan';
import helmet from 'helmet';
import authRouter from './routers/AuthRouter';
import userRouter from './routers/UserRouter';
import articleRouter from './routers/ArticleRouter';
import connectDB from './config/db';


const app = express();
const PORT = process.env.PORT || 4500;

// Middleware
const corsOptions = {
    origin: [process.env.REDIRECT_URL, process.env.SERVER_URL].filter((url): url is string => url !== undefined),
    credentials: true,
    exposedHeaders: ['x-access-token'],
};
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" }, // This fixes the issue
    })
);
app.use(cors(corsOptions));
app.use("/uploads", express.static("uploads"));

app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

connectDB()


// Routes
app.use('/api/auth', authRouter);
app.use('/api/profile', userRouter);
app.use('/api/article', articleRouter);

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
export default app;