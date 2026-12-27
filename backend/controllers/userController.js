import User from "../models/UserSchema.js";
import generateOTP from "../utils/generateOTP.js";
import bcrypt from "bcrypt";
import sendEmail from "../utils/sendEmail.js";
import { createToken } from "../middleware/requireAuth.js";

// Copy of the user that is safe to send to the client
const toPublicUser = (user) => {
    const { password, otp, otpExpiry, otpAttempts, resetPasswordToken, resetPasswordExpires, ...publicUser } = user.toObject();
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
        { new: true }
    );

    return user?.otp === otp ? user : null;
};

export const registerControllers = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // console.log(name, email, password);

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter All Fields",
            })
        }

        let user = await User.findOne({ email });

        if (user) {
            return res.status(409).json({
                success: false,
                message: "User already Exists",
            });
        }

        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(password, salt);

        // console.log(hashedPassword);

        let newUser = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        return res.status(200).json({
            success: true,
            message: "User Created Successfully",
            user: toPublicUser(newUser),
            userId: newUser._id,
            token: createToken(newUser._id),
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }

}
export const loginControllers = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // console.log(email, password);

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter All Fields",
            });
        }

        const user = await User.findOne({ email });
        // console.log("Login email:", email);
        // console.log("User found in DB:", user);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        // console.log("Password match:", isMatch);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Incorrect Email or Password",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Welcome back, ${user.name}`,
            user: toPublicUser(user),
            userId: user._id,
            token: createToken(user._id),
        });

    }
    catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
}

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
            { new: true });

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

        const otp = generateOTP();
        const now = Date.now();

        // Only replace the OTP if the last one was sent over a minute ago
        const updated = await User.findOneAndUpdate(
            {
                _id: user._id,
                $or: [
                    { otpExpiry: null },
                    { otpExpiry: { $lte: new Date(now + OTP_LIFETIME_MS - OTP_RESEND_MS) } },
                ],
            },
            { otp, otpExpiry: new Date(now + OTP_LIFETIME_MS), otpAttempts: 0 }
        );
        if (!updated) {
            return res.status(429).json({
                success: false,
                message: "An OTP was just sent. Please wait a minute before asking for another.",
            });
        }

        try {
            await sendEmail({
                to: email,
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
              Sent to ${email} • Not you? Please ignore this email.
            </p>
          </div>
        `,
            });
        } catch (error) {
            // Drop the unsent OTP so the user can retry straight away
            await User.updateOne({ _id: user._id, otp }, { $unset: { otp: 1, otpExpiry: 1, otpAttempts: 1 } });
            throw error;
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
        const user = await checkOtp(email, otp);
        if (!user) return res.status(400).json({ success: false, message: INVALID_OTP });

        user.password = await bcrypt.hash(newPassword, 10);

        // Clear OTP fields
        user.otp = undefined;
        user.otpExpiry = undefined;
        user.otpAttempts = undefined;

        await user.save();

        return res.status(200).json({ success: true, message: "Password reset successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
