import axios from "axios";
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "../constants/apiRoutes";


export const UpdateProfile = async (firstName: string, lastName: string, phone: string, dateOfBirth: string, userId: string | undefined) => {
    try {
        const response = await axiosInstance.put(API_ROUTES.USER.UPDATE_PROFILE, { firstName, lastName, phone, dateOfBirth, userId }, { withCredentials: true });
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