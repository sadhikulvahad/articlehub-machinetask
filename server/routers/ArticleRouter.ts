import { Router } from "express";
import ArticleController from "../controller/ArticleController";
import { upload } from "../middleware/Multer";

const router = Router();

router.get("/", ArticleController.getAllArticles);
router.get("/:id", ArticleController.getArticleById);

router.post("/", upload.single("image"), ArticleController.createArticle);

router.put("/like", ArticleController.likeArticle);
router.put("/dislike", ArticleController.dislikeArticle);
router.put("/:id", upload.single("image"), ArticleController.updateArticle);

router.delete("/:id", ArticleController.deleteArticle);

export default router;
