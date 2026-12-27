import User from "../models/UserSchema.js";
import generateOTP from "../utils/generateOTP.js";
import nodemailer from "nodemailer";
import bcrypt from "bcrypt";
import crypto from "crypto";
import sendEmail from "../utils/sendDueDateReminders.js";
import { createToken } from "../middleware/requireAuth.js";

// Copy of the user that is safe to send to the client
const toPublicUser = (user) => {
    const { password, otp, otpExpiry, resetPasswordToken, resetPasswordExpires, ...publicUser } = user.toObject();
    return publicUser;
};

// A missing OTP must never match: with no reset pending, user.otp is undefined
const isOtpMatch = (user, otp) =>
    Boolean(user?.otp && user.otpExpiry) && typeof otp === "string" && user.otp === otp;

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

export const forgotPasswordController = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const expiry = Date.now() + 1000 * 60 * 60; // 1 hour

        user.resetPasswordToken = token;
        user.resetPasswordExpires = expiry;
        await user.save();

        const resetLink = `https://spendwise.com/reset-password/${token}`;
        const emailContent = `
            <p>You requested a password reset for your SpendWise account.</p>
            <p>Click <a href="${resetLink}">here</a> to reset your password. This link expires in 1 hour.</p>
        `;

        await sendEmail(user.email, "Reset Your SpendWise Password", emailContent);

        return res.status(200).json({
            success: true,
            message: "Reset email sent successfully",
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

export const resetPasswordController = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (!newPassword) {
            return res.status(400).json({ success: false, message: "New password is required" });
        }

        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired token",
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successful",
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};



const transporter = nodemailer.createTransport({
    service: 'gmail', // Use 'service' instead of host/port for Gmail
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: { 
      rejectUnauthorized: false 
    },
    // logger: true,
    // debug: true
  });
  
  // 1️⃣ Send OTP
  export const sendOTP = async (req, res) => {
    const { email } = req.body;
  
    try {
      // Email format validation
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid email format" 
        });
      }
  
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: "User not found" 
        });
      }
  
      const otp = generateOTP();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
  
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();
  
      const mailOptions = {
        from: `"SpendWise Team" <${process.env.EMAIL_USER}>`, // Format matters
        to: email,
        subject: "Your one-time password for SpendWise", // Neutral subject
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
        headers: {
          'X-Priority': '1', // High priority
          'X-MSMail-Priority': 'High',
          'Importance': 'High'
        }
      };
  
      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent:', info.messageId);
  
      return res.status(200).json({ 
        success: true, 
        message: "OTP sent to email",
        // For development only - remove in production:
        debug: process.env.NODE_ENV === 'development' ? { otp } : undefined
      });
  
    } catch (error) {
      console.error('Email send failed:', {
        error: error.message,
        stack: error.stack,
        response: error.response
      });
  
      return res.status(500).json({
        success: false,
        message: "Failed to send OTP",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  };
// 2️⃣ Verify OTP
export const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!isOtpMatch(user, otp))
            return res.status(400).json({ success: false, message: "Invalid OTP" });

        if (user.otpExpiry < new Date())
            return res.status(400).json({ success: false, message: "OTP expired" });

        return res.status(200).json({ success: true, message: "OTP verified" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 3️⃣ Reset Password
export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!isOtpMatch(user, otp))
            return res.status(400).json({ success: false, message: "Invalid OTP" });

        if (user.otpExpiry < new Date())
            return res.status(400).json({ success: false, message: "OTP expired" });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;

        // Clear OTP fields
        user.otp = undefined;
        user.otpExpiry = undefined;

        await user.save();

        return res.status(200).json({ success: true, message: "Password reset successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};