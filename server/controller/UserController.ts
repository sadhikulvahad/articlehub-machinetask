import { Request, Response } from "express";
import { UserModel } from "../models/UserModel";
import { comparePassword, hashPassword } from "../middleware/HashPassword";


export const GetProfile = async (req: Request, res: Response) => {
    try {
        const userId = req.params.id;

        if (!userId) {
            return res.status(400).json({ message: "User ID is required" });
        }

        const user = await UserModel.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}


export const UpdateProfile = async (req: Request, res: Response) => {
    try {
        const { firstName, lastName, phone, dateOfBirth, userId } = req.body;
        console.log(req.body);
        if (!userId) {
            return res.status(400).json({ message: "User ID is required" });
        }
        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            { firstName, lastName, phone, dateOfBirth },
            { new: true }
        ).select('-password');
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ message: "Profile updated successfully", user: updatedUser });
    } catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}