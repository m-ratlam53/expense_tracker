import express from "express";
import cors from "cors";
import { connectDB } from "./DB/Database.js";
import bodyParser from "body-parser";
import * as dotenv from "dotenv"; import helmet from "helmet";
import morgan from "morgan";
import transactionRoutes from "./Routers/Transactions.js";
import userRoutes from "./Routers/userRouter.js";
import { fileURLToPath } from "url"; // Needed for ES modules
import path from "path";
import splitExpenseRouter from "./Routers/splitExpenseRouter.js";
import "./utils/sendDueDateReminders.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ 
  path: path.resolve(__dirname, "config/config.env") 
});
console.log("Environment Variables:", {
  PORT: process.env.PORT,
  EMAIL_USER: process.env.EMAIL_USER ? "***" + process.env.EMAIL_USER.slice(-4) : "undefined",
  MONGO_URL: process.env.MONGO_URL ? "***" + process.env.MONGO_URL.slice(-20) : "undefined"
});

const app = express();

const port = process.env.PORT;

connectDB();

const allowedOrigins = [
  "https://main.d1sj7cd70hlter.amplifyapp.com",
  "https://expense-tracker-app-three-beryl.vercel.app",
  "http://localhost:3000", 
];

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: allowedOrigins, 
    credentials: true, 
    methods: ["GET", "POST", "PUT", "DELETE"], 
    allowedHeaders: ["Content-Type", "Authorization"] 
  })
);
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("dev"));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Router
app.use("/api/v1", transactionRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/split-expense", splitExpenseRouter);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Optionally log headers for debugging
app.use((req, res, next) => {
  console.log("CORS headers set");
  console.log(res.getHeaders());
  next();
});

app.listen(port, () => {
  console.log(`Server is listening on http://localhost:${port}`);
});
