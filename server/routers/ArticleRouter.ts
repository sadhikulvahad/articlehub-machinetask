import { Router } from "express";
import { CreateArticle, DeleteArticle, DislikeArticle, GetAllArticles, GetArticleById, LikeArticle, UpdateArticle } from "../controller/ArticleController";
import { upload } from "../middleware/Multer";


const router = Router()

router.get('/:id', GetArticleById)
router.get('/', GetAllArticles)
router.post('/', upload.single('image'), CreateArticle)
router.put('/:id', upload.single('image'), UpdateArticle)
router.delete('/:id', DeleteArticle)
router.put('/like', LikeArticle)
router.put('/dislike', DislikeArticle)

export default router;