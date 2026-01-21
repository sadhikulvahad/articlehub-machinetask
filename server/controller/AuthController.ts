import { Request, Response } from "express";
import { UserModel } from "../models/UserModel";
import { comparePassword, hashPassword } from "../middleware/HashPassword";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} from "../middleware/JWT";
import { JwtPayload } from "jsonwebtoken";
import { jwtDecode } from "jwt-decode";
import { HttpStatus } from "../constants/enums";
import { AuthMessages, CommonMessages } from "../constants/messages";
import AuthService from "../service/AuthService";

interface DecodedToken extends JwtPayload {
    id: string;
    email: string;
}

class AuthController {

    async login(req: Request, res: Response): Promise<Response> {
        try {
            const { email, password, phone } = req.body;

            if (!email && !phone) {
                return res.status(HttpStatus.BAD_REQUEST).json({
                    message: AuthMessages.EMAIL_OR_PHONE_REQUIRED
                });
            }

            if (!password) {
                return res.status(HttpStatus.BAD_REQUEST).json({
                    message: AuthMessages.PASSWORD_REQUIRED
                });
            }

            const { user, accessToken, refreshToken } = await AuthService.login(email, phone, password);

            res.cookie("refreshToken", refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: "none",
                maxAge: 7 * 24 * 60 * 60 * 1000
            });

            return res
                .header("x-access-token", accessToken)
                .status(HttpStatus.OK)
                .json({
                    message: AuthMessages.LOGIN_SUCCESS,
                    accessToken,
                    user
                });

        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                message: CommonMessages.SERVER_ERROR,
                error
            });
        }
    }

    async signup(req: Request, res: Response): Promise<Response> {
        try {
            const {
                firstName,
                lastName,
                email,
                password,
                phone,
                dateOfBirth
            } = req.body;

            if (
                !firstName ||
                !lastName ||
                !email ||
                !password ||
                !phone ||
                !dateOfBirth
            ) {
                return res.status(HttpStatus.BAD_REQUEST).json({
                    message: CommonMessages.ALL_FIELDS_REQUIRED
                });
            }

            const existingUser = await UserModel.findOne({ email });
            const existingPhone = await UserModel.findOne({ phone });

            if (existingUser || existingPhone) {
                return res.status(HttpStatus.CONFLICT).json({
                    message: AuthMessages.USER_EXISTS
                });
            }

            const newUser = await AuthService.signup({
                firstName,
                lastName,
                email,
                password,
                phone,
                dateOfBirth
            });

            return res.status(HttpStatus.OK).json({
                message: AuthMessages.REGISTER_SUCCESS,
                user: newUser
            });

        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                message: CommonMessages.SERVER_ERROR,
                error
            });
        }
    }

    async resetPassword(req: Request, res: Response): Promise<Response> {
        try {
            const { id, currentPassword, newPassword } = req.body;

            if (!id || !currentPassword || !newPassword) {
                return res.status(HttpStatus.BAD_REQUEST).json({
                    message: CommonMessages.ALL_FIELDS_REQUIRED
                });
            }

            const user = await AuthService.resetPassword(id, currentPassword, newPassword);

            return res.status(HttpStatus.OK).json({
                message: AuthMessages.PASSWORD_RESET_SUCCESS
            });

        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                message: CommonMessages.SERVER_ERROR,
                error
            });
        }
    }

    async refreshToken(req: Request, res: Response): Promise<Response> {
        try {
            const refreshToken = req.cookies.refreshToken;

            if (!refreshToken) {
                return res.status(HttpStatus.UNAUTHORIZED).json({
                    message: AuthMessages.REFRESH_TOKEN_NOT_FOUND
                });
            }

            const decoded = await verifyRefreshToken(
                refreshToken
            ) as DecodedToken;

            if (!decoded) {
                return res.status(HttpStatus.FORBIDDEN).json({
                    message: AuthMessages.INVALID_REFRESH_TOKEN
                });
            }

            const accessToken = await generateAccessToken(
                { id: decoded.id, email: decoded.email },
                "1h"
            );

            return res.status(HttpStatus.OK).json({ accessToken });

        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                message: CommonMessages.SERVER_ERROR,
                error
            });
        }
    }

    async logout(req: Request, res: Response): Promise<Response> {
        try {
            const { token } = req.body;

            if (!token) {
                return res.status(HttpStatus.BAD_REQUEST).json({
                    error: AuthMessages.TOKEN_REQUIRED
                });
            }

            const decoded = jwtDecode<{ exp: number }>(token);

            if (!decoded?.exp) {
                return res.status(HttpStatus.UNAUTHORIZED).json({
                    error: AuthMessages.INVALID_TOKEN
                });
            }

            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: true,
                sameSite: "none",
                path: "/"
            });

            return res.status(HttpStatus.OK).json({
                message: AuthMessages.LOGOUT_SUCCESS
            });

        } catch (error: any) {
            return res.status(error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR).json({
                error: error.message || CommonMessages.SERVER_ERROR
            });
        }
    }
}

export default new AuthController();
