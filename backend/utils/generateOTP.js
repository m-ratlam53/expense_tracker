import { randomInt } from "crypto";

const generateOTP = () => randomInt(100000, 1000000).toString(); // 6-digit numeric OTP

export default generateOTP;
