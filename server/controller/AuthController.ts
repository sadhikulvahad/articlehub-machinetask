import { Request, Response } from "express"
import { UserModel } from "../models/UserModel";
import { comparePassword, hashPassword } from "../middleware/HashPassword";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../middleware/JWT";
import { JwtPayload } from "jsonwebtoken";
import { jwtDecode } from "jwt-decode";

interface DecodedToken extends JwtPayload {
    id: string;
    email: string;
}


export const Login = async (req: Request, res: Response) => {
    try {

        const { email, password, phone } = req.body

        if (!email && !phone) {
            return res.status(400).json({ message: "Email or Phone number is required" })
        }

        if (!password) {
            return res.status(400).json({ message: "Password is required" })
        }

        const user = await UserModel.findOne({ $or: [{ email }, { phone }] })

        if (!user) {
            return res.status(404).json({ message: "User not found, Please signup" })
        }

        const isPasswordValid = comparePassword(password, user.password)

        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid password" })
        }

        const accessToken = await generateAccessToken({ id: user._id, email: user.email }, '1h')
        const refreshToken = await generateRefreshToken({ id: user._id, email: user.email }, '7d')

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000
        }).header("x-access-token", accessToken).status(200).json({ message: "Login successful", accessToken, user })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Server error", error })
    }
}

export const Signup = async (req: Request, res: Response) => {
    try {

        const { firstName, lastName, email, password, phone, dateOfBirth } = req.body

        if (!firstName || !lastName || !email || !password || !phone || !dateOfBirth) {
            return res.status(400).json({ message: "All fields are required" })
        }

        const existingUser = await UserModel.findOne({ email })
        const existingPhone = await UserModel.findOne({ phone })
        if (existingUser || existingPhone) {
            return res.status(409).json({ message: "User already exists" })
        }

        const hashedPassword = hashPassword(password);
        const newUser = new UserModel({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            phone,
            dateOfBirth
        })
        await newUser.save()
        res.status(200).json({ message: "User registered successfully", user: newUser })
    } catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}

export const ResetPassword = async (req: Request, res: Response) => {
    try {
        const { id, currentPassword, newPassword } = req.body;

        if (!id || !currentPassword || !newPassword) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await UserModel.findOne({ _id: id });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isCurrentPasswordValid = comparePassword(currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }
        const hashedNewPassword = hashPassword(newPassword);
        user.password = hashedNewPassword;
        await user.save();
        return res.status(200).json({ message: "Password reset successful" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}

export const RefreshToken = async (req: Request, res: Response) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({ message: "Refresh token not found, please login again" });
        }
        const decoded = await verifyRefreshToken(refreshToken) as DecodedToken;
        if (!decoded) {
            return res.status(403).json({ message: "Invalid refresh token, please login again" });
        }
        console.log(decoded);
        const accessToken = await generateAccessToken({ id: decoded.id, email: decoded.email }, '1h');
        console.log(accessToken);
        return res.status(200).json({ accessToken });
    } catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}



export const Logout = async (req: Request, res: Response) => {
    try {

        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ error: 'Token is required' });
        }

        const decoded = jwtDecode<{ exp: number }>(token);

        if (!decoded) {
            throw new Error('Invalid Token')
        }

        const expiresIn = decoded.exp! - Math.floor(Date.now() / 1000);

        if (expiresIn <= 0) {
            return true
        }


        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            path: '/'
        });

        res.status(200).json({ message: 'Logout successful' });
    } catch (error: any) {
        res.status(error.statusCode || 500).json({ error: error.message || "Something went wrong" });
    }
}