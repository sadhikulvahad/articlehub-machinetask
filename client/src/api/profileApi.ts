import axios from "axios";
import axiosInstance from "./axiosInstance";


export const UpdateProfile = async (firstName: string, lastName: string, phone: string, dateOfBirth: string, userId: string | undefined) => {
    try {
        const response = await axiosInstance.put(`/profile/update`, { firstName, lastName, phone, dateOfBirth, userId }, { withCredentials: true });
        return response;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response;
        }
        else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
}