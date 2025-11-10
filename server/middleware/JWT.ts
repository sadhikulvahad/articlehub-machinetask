

import jwt, { Secret, SignOptions } from "jsonwebtoken";

const jwtAccessTokenSecret: Secret = process.env.JWT_ACCESS_TOKEN_SECRET!
const jwtRefreshTokenSecret: Secret = process.env.JWT_REFRESH_TOKEN_SECRET!



export const generateAccessToken = async (
    payload: object,
    expiresIn: SignOptions["expiresIn"]
): Promise<string> => {
    return jwt.sign(payload, jwtAccessTokenSecret, { expiresIn });
};

export const verifyAccessToken = async (token: string) => {
    try {
        return jwt.verify(token, jwtAccessTokenSecret);
    } catch (error) {
        return null;
    }
}

export const generateRefreshToken = async (payload: object, expiresIn: SignOptions["expiresIn"]) => {
    return jwt.sign(payload, jwtRefreshTokenSecret, { expiresIn });
}

export const verifyRefreshToken = async (token: string) => {
    try {
        return jwt.verify(token, jwtRefreshTokenSecret);
    } catch (error) {
        return null;
    }
}