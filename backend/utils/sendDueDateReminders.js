import cron from "node-cron";
import moment from "moment";
import Transaction from "../models/TransactionModel.js";
import User from "../models/UserSchema.js";
import sendEmail from "./sendEmail.js";

const TIMEZONE = "Asia/Kolkata";
const INDIA_OFFSET_MINUTES = 330;
const FIRST_HOUR = 8;
const LAST_HOUR = 21;

// Emails everyone with an expense due today or tomorrow, once per due date.
export const sendDueReminders = async (now = new Date()) => {
  // Due dates are stored as midnight UTC of the chosen day, so take today's date
  // in India and look it up as UTC.
  const today = moment.utc(moment(now).utcOffset(INDIA_OFFSET_MINUTES).format("YYYY-MM-DD"));
  const dueSoon = {
    dueDate: { $gte: today.toDate(), $lt: today.clone().add(2, "days").toDate() },
    reminderSent: { $ne: true },
  };

  for (const { _id } of await Transaction.find(dueSoon, "_id")) {
    // Claim it first, so two runs can't send the same reminder
    const txn = await Transaction.findOneAndUpdate({ _id, ...dueSoon }, { reminderSent: true });
    if (!txn) continue;

    try {
      const user = await User.findById(txn.user);
      if (!user) continue;

      await sendEmail({
        to: user.email,
        subject: "📌 Payment Due Reminder",
        text: `Reminder: Your expense "${txn.title}" is due on ${moment.utc(txn.dueDate).format("D MMM YYYY")}. Don't forget to pay!`,
      });
    } catch (error) {
      console.error("Error sending reminder email:", error.message);
      await Transaction.updateOne({ _id }, { reminderSent: false }); // retry on the next run
    }
  }
};

const runSafely = () =>
  sendDueReminders().catch((error) => console.error("Reminder check failed:", error.message));

// Runs hourly and at startup, not just at 8 AM, because Render's free plan
// sleeps when idle and would miss a single daily run.
export const startReminders = () => {
  cron.schedule(`0 ${FIRST_HOUR}-${LAST_HOUR} * * *`, runSafely, { timezone: TIMEZONE });

  const hour = moment().utcOffset(INDIA_OFFSET_MINUTES).hour();
  if (hour >= FIRST_HOUR && hour <= LAST_HOUR) runSafely();
};
