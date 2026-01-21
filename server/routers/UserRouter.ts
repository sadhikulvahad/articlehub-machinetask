import { Router } from "express";
import UserController  from "../controller/UserController"; 


const router = Router()

router.get('/:id', UserController.getProfile)
router.put('/update', UserController.updateProfile)

export default router;