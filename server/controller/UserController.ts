import { Request, Response } from "express";
import { UserModel } from "../models/UserModel";
import { comparePassword, hashPassword } from "../middleware/HashPassword";
import { HttpStatus } from "../constants/enums";
import { ArticleMessages, CommonMessages, UserMessages } from "../constants/messages";
import UserService from "../service/UserService";


class UserController {

    async getProfile(req: Request, res: Response) {
        try {
            const userId = req.params.id;

            if (!userId) {
                return res.status(HttpStatus.BAD_REQUEST).json({ message: UserMessages.USER_ID_REQUIRED });
            }

            const user = await UserService.getProfile(userId);

            return res.status(HttpStatus.OK).json({ user });
        } catch (error: any) {
            if (error.message === "USER_NOT_FOUND") {
                return res
                    .status(HttpStatus.NOT_FOUND)
                    .json({ message: UserMessages.USER_NOT_FOUND });
            }
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error })
        }
    }


    async updateProfile(req: Request, res: Response) {
        try {
            const { userId, firstName, lastName, phone, dateOfBirth } = req.body;

            if (!userId) {
                return res
                    .status(HttpStatus.BAD_REQUEST)
                    .json({ message: UserMessages.USER_ID_REQUIRED });
            }

            const user = await UserService.updateProfile(userId, {
                firstName,
                lastName,
                phone,
                dateOfBirth
            });

            return res.status(HttpStatus.OK).json({
                message: UserMessages.PROFILE_UPDATED,
                user
            });

        } catch (error: any) {
            if (error.message === "USER_NOT_FOUND") {
                return res
                    .status(HttpStatus.NOT_FOUND)
                    .json({ message: UserMessages.USER_NOT_FOUND });
            }

            return res
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .json({ message: CommonMessages.SERVER_ERROR });
        }
    }

}


export default new UserController();