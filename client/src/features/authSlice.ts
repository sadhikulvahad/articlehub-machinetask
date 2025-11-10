import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';


interface User {
    _id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    dateOfBirth: string;
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginSuccess(state, action: PayloadAction<{ user: User; accessToken: string }>) {
            console.log(action.payload)
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.accessToken = action.payload.accessToken;
        },
        logout(state) {
            state.user = null;
            state.accessToken = null;
            state.isAuthenticated = false;
        },
        setToken(state, action: PayloadAction<string | null>) {
            state.accessToken = action.payload;
        },
        setAuth: (state, action) => {
            const { user, accessToken } = action.payload;
            if (state.user?._id === user?.id && state.accessToken === accessToken) {
                return state;
            }
            return { ...state, user, accessToken };
        },
    },
})


export const { loginSuccess, logout, setToken, setAuth } = authSlice.actions;
export default authSlice.reducer;
