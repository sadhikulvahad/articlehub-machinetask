import { Router } from "express";
import { Login, Logout, RefreshToken, ResetPassword, Signup } from "../controller/AuthController";

const router = Router()


router.post('/login', Login)
router.post('/signup', Signup)
router.post('/reset-password', ResetPassword)
router.post('/refresh-token', RefreshToken)
router.post('/logout', Logout)



export default router;