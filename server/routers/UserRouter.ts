import { Router } from "express";
import { GetProfile, UpdateProfile } from "../controller/UserController";


const router = Router()

router.get('/:id', GetProfile)
router.put('/update', UpdateProfile)

export default router;