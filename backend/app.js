import "./utils/loadEnv.js"; // must stay first
import express from "express";
import cors from "cors";
import { connectDB } from "./DB/Database.js";
import bodyParser from "body-parser";
import helmet from "helmet";
import morgan from "morgan";
import transactionRoutes from "./Routers/Transactions.js";
import userRoutes from "./Routers/userRouter.js";
import splitExpenseRouter from "./Routers/splitExpenseRouter.js";
import "./utils/sendDueDateReminders.js";

console.log("Environment Variables:", {
  PORT: process.env.PORT,
  EMAIL_USER: process.env.EMAIL_USER ? "***" + process.env.EMAIL_USER.slice(-4) : "undefined",
  MONGO_URL: process.env.MONGO_URL ? "***" + process.env.MONGO_URL.slice(-20) : "undefined"
});

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Add it to backend/.env or your host's environment settings.");
  process.exit(1);
}

const app = express();

const port = process.env.PORT;

connectDB();

const allowedOrigins = [
  "http://localhost:3000", 
  "https://spend-wise-r929.onrender.com"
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
