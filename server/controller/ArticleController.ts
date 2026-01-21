import { Request, Response } from "express";
import { ArticleModel } from "../models/ArticleModel";
import { predefinedCategories, predefinedTags } from "../constants/ArticleOptions";
import { HttpStatus } from "../constants/enums";
import { ArticleMessages, CommonMessages } from "../constants/messages";
import ArticleService from "../service/ArticleService";

class ArticleController {

    async getAllArticles(req: Request, res: Response): Promise<Response> {
        try {
            const { category, tag } = req.query;

            let filter: any = { isDeleted: false };

            if (category && category !== "All") {
                filter.category = category;
            }

            if (tag && tag !== "All") {
                const tagsArray = (tag as string).split(",");
                filter.tags = { $in: tagsArray };
            }

            const articles = await ArticleService.getAll(filter);


            const updatedArticles = articles.map(article => ({
                ...article.toObject(),
                image: article.image
                    ? `${process.env.SERVER_URL}/uploads/${article.image}`
                    : null
            }));

            return res.status(HttpStatus.OK).json({ articles: updatedArticles });
        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error });
        }
    }

    async getArticleById(req: Request, res: Response): Promise<Response> {
        try {
            const articleId = req.params.id;

            if (!articleId) {
                return res.status(HttpStatus.BAD_REQUEST).json({ message: ArticleMessages.ARTICLE_ID_REQUIRED });
            }

            const articles = await ArticleService.getByAuthor(articleId);

            if (!articles.length) {
                return res.status(HttpStatus.NOT_FOUND).json({ message: ArticleMessages.ARTICLE_NOT_FOUND });
            }

            const updatedArticles = articles.map(article => ({
                ...article.toObject(),
                image: article.image
                    ? `${process.env.SERVER_URL}/uploads/${article.image}`
                    : null
            }));

            return res.status(HttpStatus.OK).json({ articles: updatedArticles });
        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error });
        }
    }

    async createArticle(req: Request, res: Response): Promise<Response> {
        try {
            const { title, content, authorId, tag, category } = req.body;
            const file = req.file;

            if (!title || !content || !authorId || !tag || !category) {
                return res.status(HttpStatus.BAD_REQUEST).json({ message: CommonMessages.ALL_FIELDS_REQUIRED });
            }

            if (!predefinedTags.includes(tag)) {
                return res.status(HttpStatus.BAD_REQUEST).json({ message: ArticleMessages.INVALID_TAG });
            }

            if (!predefinedCategories.includes(category)) {
                return res.status(HttpStatus.BAD_REQUEST).json({ message: ArticleMessages.INVALID_CATEGORY });
            }

            const newArticle = await ArticleService.create({
                title,
                content,
                authorId,
                tag,
                category,
                image: file?.filename || null
            });

            return res.status(HttpStatus.CREATED).json({
                message: ArticleMessages.ARTICLE_CREATED,
                article: newArticle
            });
        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error });
        }
    }

    async updateArticle(req: Request, res: Response): Promise<Response> {
        try {
            const id = req.params.id;
            const { title, content, tag, category } = req.body;

            if (!id) {
                return res.status(HttpStatus.BAD_REQUEST).json({ message: ArticleMessages.ARTICLE_ID_REQUIRED });
            }

            const updatedArticle = await ArticleService.update(id, {
                ...(title && { title }),
                ...(content && { content }),
                ...(tag && { tag }),
                ...(category && { category })
            });

            if (!updatedArticle) {
                return res.status(HttpStatus.NOT_FOUND).json({ message: ArticleMessages.ARTICLE_NOT_FOUND });
            }

            return res.status(HttpStatus.OK).json({
                message: ArticleMessages.ARTICLE_UPDATED,
                article: updatedArticle
            });
        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error });
        }
    }

    async deleteArticle(req: Request, res: Response): Promise<Response> {
        try {
            const articleId = req.params.id;

            const deletedArticle = await ArticleService.softDelete(articleId);

            if (!deletedArticle) {
                return res.status(HttpStatus.NOT_FOUND).json({ message: ArticleMessages.ARTICLE_NOT_FOUND });
            }

            return res.status(HttpStatus.OK).json({
                message: ArticleMessages.ARTICLE_DELETED,
                article: deletedArticle
            });
        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error });
        }
    }

    async likeArticle(req: Request, res: Response): Promise<Response> {
        try {
            const { articleId, userId } = req.body;

            const article = await ArticleService.like(articleId, userId);

            return res.status(HttpStatus.OK).json({
                message: ArticleMessages.ARTICLE_LIKED,
                article
            });
        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error });
        }
    }

    async dislikeArticle(req: Request, res: Response): Promise<Response> {
        try {
            const { articleId, userId } = req.body;

            const article = await ArticleService.dislike(articleId, userId);

            return res.status(HttpStatus.OK).json({
                message: ArticleMessages.ARTICLE_DISLIKED,
                article
            });
        } catch (error) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: CommonMessages.SERVER_ERROR, error });
        }
    }
}

export default new ArticleController();
