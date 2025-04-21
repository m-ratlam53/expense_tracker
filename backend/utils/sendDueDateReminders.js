import cron from "node-cron";
import nodemailer from "nodemailer";
import Transaction from "../models/TransactionModel.js";
import User from "../models/UserSchema.js";
import dotenv from "dotenv";

dotenv.config({ path: "../config/config.env" });

const sendReminderEmail = async (email, title, dueDate) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "spendwise.help@gmail.com",
      pass: process.env.EMAIL_PASS, // Use environment variable for security
    },
  });

  const mailOptions = {
    from: "spendwise.help@gmail.com",
    to: email,
    subject: "📌 Payment Due Reminder",
    text: `Reminder: Your expense "${title}" is due on ${dueDate.toDateString()}. Don't forget to pay!`,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("Error sending reminder email:", error);
    } else {
      console.log("Reminder email sent:", info.response);
    }
  });
};

// Run every day at 8 AM
cron.schedule("0 8 * * *", async () => {
  console.log("🔔 Checking for due date reminders...");

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1); // Check for expenses due tomorrow

  const transactions = await Transaction.find({ dueDate: tomorrow });

  for (const txn of transactions) {
    const user = await User.findById(txn.user);
    if (user) {
      sendReminderEmail(user.email, txn.title, txn.dueDate);
    }
  }
});

console.log("📅 Due date reminder cron job started...");

export default sendReminderEmail;
