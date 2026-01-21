import axios from "axios"
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "../constants/apiRoutes";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:4500/api";


export const login = async (email: string, password: string) => {
    try {
        const response = await axios.post(`${API}/auth/login`, { email, password }, { withCredentials: true });
        return response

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

export const register = async (email: string, phone: string, password: string, dateOfBirth: string, firstName: string, lastName: string) => {
    try {
        const response = await axios.post(`${API}/auth/signup`, { email, phone, password, dateOfBirth, firstName, lastName });
        return response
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

export const resetPassword = async (id: string | undefined, currentPassword: string, newPassword: string) => {
    try {
        const response = await axiosInstance.post(API_ROUTES.AUTH.RESET_PASSWORD, { id, currentPassword, newPassword }, { withCredentials: true });
        return response;
    }
    catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response;
        }
        else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
}


export const logoutApi = async (token: string) => {
    try {
        const response = await axiosInstance.post(API_ROUTES.AUTH.LOGOUT, { token }, { withCredentials: true });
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