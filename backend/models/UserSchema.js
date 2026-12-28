import mongoose from "mongoose";
import validator from "validator";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// User Schema Model - (Name, email, password, creation Date) with validation rules
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique : true,
        validate : validator.isEmail,
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength : [6, "Password Must Be Atleast 6 characters"],
    },
    // False until a new user enters the emailed code. Accounts from before this
    // check have no value and are treated as verified.
    emailVerified: {
        type: Boolean,
    },
    tokenVersion: {
        type: Number,
        default: 0,
    },
    isAvatarImageSet: {
        type: Boolean,
        default: false,
    },

    avatarImage: {
        type: String,
        default: ""
    },
    transactions: {
        type: [],
    },

    resetPasswordToken: {
        type: String,
    },
    resetPasswordExpires: {
        type: Date,
    },
    
    otp: {
        type: String,
      },
      
      otpExpiry: {
        type: Date,
      },

      otpAttempts: {
        type: Number,
      },
            
    createdAt: {
        type:Date,
        default: Date.now,
    },

    

});

const User = mongoose.model("User", userSchema);

export default  User;