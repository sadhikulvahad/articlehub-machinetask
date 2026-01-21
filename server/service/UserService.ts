import { UserModel } from "../models/UserModel";

class UserService {

    async getProfile(userId: string) {
        const user = await UserModel
            .findById(userId)
            .select("-password");

        if (!user) {
            throw new Error("USER_NOT_FOUND");
        }

        return user;
    }

    async updateProfile(
        userId: string,
        data: {
            firstName?: string;
            lastName?: string;
            phone?: string;
            dateOfBirth?: string;
        }
    ) {
        const updatedUser = await UserModel
            .findByIdAndUpdate(userId, data, { new: true })
            .select("-password");

        if (!updatedUser) {
            throw new Error("USER_NOT_FOUND");
        }

        return updatedUser;
    }
}

export default new UserService();
