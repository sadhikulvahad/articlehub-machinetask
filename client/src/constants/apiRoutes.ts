export const API_ROUTES = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/signup",
    RESET_PASSWORD: "/auth/reset-password",
    LOGOUT: "/auth/logout",
    REFRESH_TOKEN: "/auth/refresh-token",
  },

  ARTICLE: {
    BASE: "/article",
    BY_ID: (id: string) => `/article/${id}`,
    LIKE: "/article/like",
    DISLIKE: "/article/dislike",
  },

  USER: {
    UPDATE_PROFILE: "/profile/update",
  },
} as const;
