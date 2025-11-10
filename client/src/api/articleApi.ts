import axios from "axios";
import axiosInstance from "./axiosInstance";

export const getAllArticles = async (category?: string, tag?: string) => {
    try {
        const response = await axiosInstance.get("/article", {
            params: { category, tag },
        });
        return response.data.articles;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response;
        } else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
};

export const getArticleById = async (id: string | undefined) => {
    try {
        const response = await axiosInstance.get(`/article/${id}`);
        return response
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response;
        } else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
};

export const createArticle = async (formData: FormData) => {
    try {
        const response = await axiosInstance.post("/article", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response;
        } else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
};

// ✅ Update Article
export const updateArticle = async (id: string, formData: FormData) => {
    try {
        const response = await axiosInstance.put(`/article/${id}`, formData);
        return response
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response;
        } else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
};

// ✅ Delete Article (soft delete)
export const deleteArticle = async (id: string) => {
    try {
        const response = await axiosInstance.delete(`/article/${id}`);
        return response
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response
        } else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
};

// ✅ Like Article
export const likeArticle = async (articleId: string, userId: string) => {
    try {

        const response = await axiosInstance.put("/article/like", {
            articleId,
            userId,
        });
        return response
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response
        } else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
};

// ✅ Dislike Article
export const dislikeArticle = async (articleId: string, userId: string) => {
    try {
        const response = await axiosInstance.put("/article/dislike", {
            articleId,
            userId,
        });
        return response
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return error.response;
        } else {
            console.error("Unexpected error", error);
            return { status: 500, data: { error: "Unexpected error occurred" } };
        }
    }
};
