import { NextFunction, Request, Response } from "express";
import { generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken } from "./JWT";


export const auth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization
        const accessToken = authHeader?.startsWith('Bearer') ? authHeader.split(' ')[1] : null

        if (accessToken) {
            try {
                const decoded = await verifyAccessToken(accessToken);
                if (!decoded) {
                    throw new Error("Invalid token");
                }

                // attach user info if needed
                (req as any).user = decoded;
                return next();
            } catch (error: any) {
                if (error.name !== 'TokenExpiredError') {
                    return res.status(401).json({ error: 'Invalid access token' });
                }
            }
        }

        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({ error: 'Authorization required' });
        }

        const decodedRefresh: any = await verifyRefreshToken(refreshToken);
        if (!decodedRefresh) {
            res.clearCookie('refreshToken', { httpOnly: true, secure: true, sameSite: 'none', path: '/' });
            return res.status(401).json({ error: 'Session expired' });
        }

        const newAccessToken = await generateAccessToken(
            { id: decodedRefresh.id, role: decodedRefresh.role },
            "15m"
        );

        const newRefreshToken = await generateRefreshToken(
            { id: decodedRefresh.id, role: decodedRefresh.role },
            "7d"
        );

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.header('x-access-token', newAccessToken);

        (req as any).user = decodedRefresh;
        next();

    } catch (error: any) {
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            path: '/',
        });
        res.status(401).json({
            error: 'Authentication failed',
            code: error.name || 'UNKNOWN_ERROR',
        });
    }
}