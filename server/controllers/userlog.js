const userM = require('../database/user');
const jwt = require('jsonwebtoken');
const transporter = require('../controllers/transporter');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Empty fields. Try again."
        });
    }

    try {
        const loginuser = await userM.findOne({ email });

        if (!loginuser) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const validpassword = await bcrypt.compare(password, loginuser.password);

        if (!validpassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: loginuser._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Successfully Logged In"
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to login. Please try again."
        });
    }
};


const logout = async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    return res.status(200).json({
        success: true,
        message: "Successfully Logged Out"
    });
};


const getUser = async (req, res) => {
    try {
        const user = await userM.findById(req.userId)
            .select('leetcode linkedin github');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            leetcode: user.leetcode,
            linkedin: user.linkedin,
            github: user.github
        });

    } catch (error) {
        console.error("Get user error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve user"
        });
    }
};


const register = async (req, res) => {
    const { username, email, password, github, linkedin, leetcode } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Empty fields. Try again."
        });
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long"
        });
    }

    try {
        const existing_user = await userM.findOne({ email });

        if (existing_user) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        const newpassword = await bcrypt.hash(password, 10);

        const newUser = new userM({
            username,
            email,
            password: newpassword,
            github,
            linkedin,
            leetcode
        });

        await newUser.save();

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(201).json({
            success: true,
            message: "Successfully Created Account"
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to register. Please try again."
        });
    }
};


const islogged = async (req, res) => {
    res.set("Cache-Control", "no-store");

    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    let payload;

    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError"
        ) {
            res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        console.error("JWT verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication service error"
        });
    }

    try {
        const username = await userM.findById(
            payload.id,
            { _id: 0, username: 1 }
        );

        if (!username) {
            res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

            return res.status(401).json({
                success: false,
                message: "User no longer exists"
            });
        }

        return res.status(200).json({
            success: true,
            username
        });

    } catch (error) {
        console.error("Database error during authentication:", error);

        return res.status(503).json({
            success: false,
            message: "Authentication temporarily unavailable"
        });
    }
};


const sendotp = async (req, res) => {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
        return res.status(400).json({
            success: false,
            message: "Invalid email"
        });
    }

    try {
        const finduser = await userM.findOne({ email });

        if (!finduser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const otp = String(crypto.randomInt(100000, 1000000));

        finduser.resetOtp = otp;
        finduser.resetOtpExpired = Date.now() + 15 * 60 * 1000;
        finduser.otpAttempts = 0;
        finduser.isotpverified = false;

        await finduser.save();

        try {
            await transporter.sendMail({
                from: process.env.SENDERS_EMAIL,
                to: email,
                subject: "Password Reset OTP",
                text: `Your OTP to reset your password is ${otp}`
            });
        } catch (mailError) {
            finduser.resetOtp = "";
            finduser.resetOtpExpired = 0;
            await finduser.save();

            throw mailError;
        }

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        });

    } catch (error) {
        console.error("Send OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send OTP. Please try again."
        });
    }
};


const verifyotp = async (req, res) => {
    const { otp, email } = req.body;

    if (
        !email ||
        typeof email !== "string" ||
        typeof otp !== "string" ||
        !/^\d{6}$/.test(otp)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid email or OTP format"
        });
    }

    try {
        const finduser = await userM.findOne({ email });

        if (!finduser) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or OTP"
            });
        }

        if (finduser.otpAttempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        if (!finduser.resetOtp || finduser.resetOtpExpired < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "OTP expired or unavailable"
            });
        }

        if (finduser.resetOtp === otp) {
            finduser.isotpverified = true;
            finduser.resetOtp = "";
            finduser.resetOtpExpired = 0;
            finduser.otpAttempts = 0;

            await finduser.save();

            return res.status(200).json({
                success: true,
                message: "OTP verified successfully"
            });
        }

        finduser.otpAttempts += 1;
        await finduser.save();

        return res.status(400).json({
            success: false,
            message: "Invalid OTP"
        });

    } catch (error) {
        console.error("OTP verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify OTP"
        });
    }
};


const resetpass = async (req, res) => {
    const { email, newpassword } = req.body;

    if (!email || !newpassword) {
        return res.status(400).json({
            success: false,
            message: "Empty fields"
        });
    }

    if (typeof newpassword !== "string" || newpassword.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long"
        });
    }

    try {
        const finduser = await userM.findOne({ email });

        if (!finduser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!finduser.isotpverified) {
            return res.status(403).json({
                success: false,
                message: "Verify OTP to proceed further"
            });
        }

        const newpasswordH = await bcrypt.hash(newpassword, 10);

        finduser.password = newpasswordH;
        finduser.resetOtp = "";
        finduser.resetOtpExpired = 0;
        finduser.isotpverified = false;
        finduser.otpAttempts = 0;

        await finduser.save();

        try {
            await transporter.sendMail({
                from: process.env.SENDERS_EMAIL,
                to: email,
                subject: "Password Reset Successfully",
                text: "Your password has been changed recently."
            });
        } catch (mailError) {
            console.error("Password reset notification failed:", mailError);
        }

        return res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });

    } catch (error) {
        console.error("Password reset error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password"
        });
    }
};


module.exports = {
    login,
    register,
    islogged,
    logout,
    sendotp,
    resetpass,
    verifyotp,
    getUser
};