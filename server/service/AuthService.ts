import { UserModel } from "../models/UserModel";
import { comparePassword, hashPassword } from "../middleware/HashPassword";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} from "../middleware/JWT";
import { AppError } from "../utils/AppError";
import { HttpStatus } from "../constants/enums";

class AuthService {

    async login(email?: string, phone?: string, password?: string) {
        if (!password || (!email && !phone)) {
            throw new AppError("INVALID_CREDENTIALS", HttpStatus.BAD_REQUEST);
        }

        const user = await UserModel.findOne({
            $or: [{ email }, { phone }]
        });

        if (!user) throw new AppError("USER_NOT_FOUND", HttpStatus.NOT_FOUND);

        const isValid = comparePassword(password, user.password);
        if (!isValid) throw new AppError("INVALID_PASSWORD", HttpStatus.BAD_REQUEST);

        const accessToken = await generateAccessToken(
            { id: user._id, email: user.email },
            "1h"
        );

        const refreshToken = await generateRefreshToken(
            { id: user._id, email: user.email },
            "7d"
        );

        return { user, accessToken, refreshToken };
    }

    async signup(data: any) {
        const { password } = data;
        data.password = hashPassword(password);

        const user = new UserModel(data);
        await user.save();

        return user;
    }

    async resetPassword(id: string, current: string, next: string) {
        const user = await UserModel.findById(id);
        if (!user) throw new AppError("USER_NOT_FOUND", HttpStatus.NOT_FOUND);

        if (!comparePassword(current, user.password)) {
            throw new AppError("INVALID_PASSWORD", HttpStatus.BAD_REQUEST);
        }

        user.password = hashPassword(next);
        await user.save();
    }
}

export default new AuthService();
