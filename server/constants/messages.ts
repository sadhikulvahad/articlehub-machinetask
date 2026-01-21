export const AuthMessages = {
    EMAIL_OR_PHONE_REQUIRED: "Email or phone number is required",
    PASSWORD_REQUIRED: "Password is required",
    USER_NOT_FOUND: "User not found, please signup",
    INVALID_PASSWORD: "Invalid password",
    LOGIN_SUCCESS: "Login successful",
    USER_EXISTS: "User already exists",
    REGISTER_SUCCESS: "User registered successfully",
    TOKEN_REQUIRED: "Token is required",
    INVALID_TOKEN: "Invalid token",
    LOGOUT_SUCCESS: "Logout successful",
    PASSWORD_RESET_SUCCESS: "Password reset successful",
    REFRESH_TOKEN_NOT_FOUND: "Refresh token not found",
    INVALID_REFRESH_TOKEN: "Invalid refresh token"
} as const;


export const CommonMessages = {
    SERVER_ERROR: "Server error",
    ALL_FIELDS_REQUIRED: "All fields are required",
    UNAUTHORIZED: "Unauthorized access"
} as const;


export const UserMessages = {
    USER_ID_REQUIRED: "User ID is required",
    USER_NOT_FOUND: "User not found",
    PROFILE_UPDATED: "Profile updated successfully"
} as const;

export const ArticleMessages = {
    ARTICLE_ID_REQUIRED: "Article ID is required",
    INVALID_TAG: "Invalid tag",
    INVALID_CATEGORY: "Invalid category",
    ARTICLE_NOT_FOUND: "Article not found",
    ARTICLE_CREATED: "Article created successfully",
    ARTICLE_UPDATED: "Article updated successfully",
    ARTICLE_DELETED: "Article deleted successfully",
    ARTICLE_LIKED: "Article liked successfully",
    ARTICLE_DISLIKED: "Article disliked successfully",
    ARTICLE_ALREADY_LIKED: "Article already liked",
    ARTICLE_ALREADY_DISLIKED: "Article already disliked"
} as const;