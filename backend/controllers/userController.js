import User from "../models/UserSchema.js";
import generateOTP from "../utils/generateOTP.js";
import bcrypt from "bcrypt";
import validator from "validator";
import sendEmail from "../utils/sendEmail.js";
import { createToken } from "../middleware/requireAuth.js";

// Copy of the user that is safe to send to the client
const toPublicUser = (user) => {
    const { password, otp, otpExpiry, otpAttempts, tokenVersion, resetPasswordToken, resetPasswordExpires, ...publicUser } = user.toObject();
    return publicUser;
};

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const OTP_RESEND_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const INVALID_OTP = `Invalid or expired OTP. After ${MAX_OTP_ATTEMPTS} wrong tries you need a new one.`;

// Returns the user if the OTP is correct, otherwise null. The attempt is counted
// before comparing, so parallel guesses can't get past the limit.
const checkOtp = async (email, otp) => {
    if (typeof email !== "string" || typeof otp !== "string" || !otp) return null;

    const user = await User.findOneAndUpdate(
        { email, otpExpiry: { $gt: new Date() }, otpAttempts: { $lt: MAX_OTP_ATTEMPTS } },
        { $inc: { otpAttempts: 1 } },
        { returnDocument: 'after' }
    );

    return user?.otp === otp ? user : null;
};

const MIN_PASSWORD_LENGTH = 6;
const PASSWORD_TOO_SHORT = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
const isPasswordValid = (password) => typeof password === "string" && password.length >= MIN_PASSWORD_LENGTH;

// Emails a new code. Returns false, sending nothing, if one was sent in the last
// minute. "changes" are saved to the user together with the code, as long as the
// user still matches "onlyIf".
const issueOtp = async (user, changes = {}, onlyIf = {}) => {
    const otp = generateOTP();
    const now = Date.now();

    const updated = await User.findOneAndUpdate(
        {
            ...onlyIf,
            _id: user._id,
            $or: [
                { otpExpiry: null },
                { otpExpiry: { $lte: new Date(now + OTP_LIFETIME_MS - OTP_RESEND_MS) } },
            ],
        },
        { ...changes, otp, otpExpiry: new Date(now + OTP_LIFETIME_MS), otpAttempts: 0 }
    );
    if (!updated) return false;

    try {
        await sendEmail({
            to: user.email,
            subject: "Your one-time password for SpendWise",
            text: `Your verification code is: ${otp}\n\nCode expires in 10 minutes.`,
            html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <p>Enter this verification code in your app:</p>
            <div style="font-size: 24px; font-weight: bold; margin: 15px 0; letter-spacing: 2px;">
              ${otp}
            </div>
            <p><small>This code expires in 10 minutes.</small></p>
            <p style="color: #777; font-size: 12px; border-top: 1px solid #eee; padding-top: 10px;">
              Sent to ${user.email} • Not you? Please ignore this email.
            </p>
          </div>
        `,
        });
    } catch (error) {
        // Drop the unsent OTP so the user can retry straight away
        await User.updateOne({ _id: user._id, otp }, { $unset: { otp: 1, otpExpiry: 1, otpAttempts: 1 } });
        throw error;
    }
    return true;
};

const sendSession = (res, user, message) =>
    res.status(200).json({
        success: true,
        message,
        user: toPublicUser(user),
        userId: user._id,
        token: createToken(user),
    });

export const registerControllers = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Please enter all fields" });
        }
        if (typeof email !== "string" || !validator.isEmail(email)) {
            return res.status(400).json({ success: false, message: "Please enter a valid email address" });
        }
        if (!isPasswordValid(password)) {
            return res.status(400).json({ success: false, message: PASSWORD_TOO_SHORT });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        let user = await User.findOne({ email });

        // An unverified account doesn't reserve the email: its real owner can still register
        if (user && user.emailVerified !== false) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists. Please log in.",
            });
        }
        user ??= await User.create({ name, email, password: hashedPassword, emailVerified: false });

        if (!(await issueOtp(user, { name, password: hashedPassword }, { emailVerified: false }))) {
            return res.status(429).json({
                success: false,
                message: "A code was just sent to this email. Log in to enter it, or try again in a minute.",
            });
        }

        return res.status(200).json({
            success: true,
            needsVerification: true,
            message: "Enter the code we sent to your email",
        });
    } catch (err) {
        console.error("Registration failed:", err.message);
        return res.status(500).json({ success: false, message: "Couldn't complete registration. Please try again." });
    }
};

export const loginControllers = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
            return res.status(400).json({ success: false, message: "Please enter all fields" });
        }

        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Incorrect email or password" });
        }

        if (user.emailVerified === false) {
            await issueOtp(user); // false means a recent code is still valid
            return res.status(403).json({
                success: false,
                needsVerification: true,
                message: "Enter the code we sent to your email",
            });
        }

        return sendSession(res, user, `Welcome back, ${user.name}`);
    } catch (err) {
        console.error("Login failed:", err.message);
        return res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
    }
};

// Finishes registration. The password is needed as well as the code, so someone who
// registered with another person's email can't have the real owner activate it for them.
export const verifyEmail = async (req, res) => {
    try {
        const { email, password, otp } = req.body;

        const user = await checkOtp(email, otp);
        if (!user || typeof password !== "string" || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ success: false, message: INVALID_OTP });
        }

        // Matching on the password too, in case someone re-registered in the meantime
        const verified = await User.findOneAndUpdate(
            { _id: user._id, password: user.password },
            { $set: { emailVerified: true }, $unset: { otp: 1, otpExpiry: 1, otpAttempts: 1 } },
            { returnDocument: 'after' }
        );
        if (!verified) return res.status(400).json({ success: false, message: INVALID_OTP });

        return sendSession(res, verified, `Welcome, ${user.name}`);
    } catch (err) {
        console.error("Email verification failed:", err.message);
        return res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
    }
};

export const setAvatarController = async (req, res, next) => {
    try {

        const userId = req.userId;

        if (req.params.id !== userId) {
            return res.status(403).json({ success: false, message: "Not allowed" });
        }

        const imageData = req.body.image;

        const userData = await User.findByIdAndUpdate(userId, {
            isAvatarImageSet: true,
            avatarImage: imageData,
        },
            { returnDocument: 'after' });

        return res.status(200).json({
            isSet: userData.isAvatarImageSet,
            image: userData.avatarImage,
        });


    } catch (err) {
        next(err);
    }
}

export const allUsers = async (req, res, next) => {
    try {
        const user = await User.find({ _id: { $ne: req.params.id } }).select([
            "email",
            "username",
            "avatarImage",
            "_id",
        ]);

        return res.json(user);
    }
    catch (err) {
        next(err);
    }
}

export const searchUserByEmail = async (req, res) => {
    const { email } = req.query;
    try {
        const user = await User.findOne({ email }, "email name");
        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 1️⃣ Send OTP
export const sendOTP = async (req, res) => {
    const { email } = req.body;

    try {
        if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ success: false, message: "Invalid email format" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (!(await issueOtp(user))) {
            return res.status(429).json({
                success: false,
                message: "An OTP was just sent. Please wait a minute before asking for another.",
            });
        }

        return res.status(200).json({ success: true, message: "OTP sent to email" });
    } catch (error) {
        console.error("Failed to send OTP:", error.message);
        return res.status(500).json({ success: false, message: "Failed to send OTP. Please try again." });
    }
};

// 2️⃣ Verify OTP
export const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const user = await checkOtp(email, otp);
        if (!user) return res.status(400).json({ success: false, message: INVALID_OTP });

        // Correct code: don't let earlier typos block the reset step
        await User.updateOne({ _id: user._id, otp }, { otpAttempts: 0 });

        return res.status(200).json({ success: true, message: "OTP verified" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 3️⃣ Reset Password
export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    try {
        if (!isPasswordValid(newPassword)) {
            return res.status(400).json({ success: false, message: PASSWORD_TOO_SHORT });
        }

        const user = await checkOtp(email, otp);
        if (!user) return res.status(400).json({ success: false, message: INVALID_OTP });

        user.password = await bcrypt.hash(newPassword, 10);
        user.tokenVersion = (user.tokenVersion || 0) + 1; // log out all devices
        user.emailVerified = true; // the code proves they own the email
        user.otp = undefined;
        user.otpExpiry = undefined;
        user.otpAttempts = undefined;

        await user.save();

        return res.status(200).json({ success: true, message: "Password reset successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
