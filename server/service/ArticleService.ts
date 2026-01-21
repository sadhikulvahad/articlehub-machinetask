import { HttpStatus } from "../constants/enums";
import { ArticleMessages } from "../constants/messages";
import { ArticleModel } from "../models/ArticleModel";
import { AppError } from "../utils/AppError";

class ArticleService {

    async getAll(filter: any) {
        return ArticleModel.find({ ...filter, isDeleted: false });
    }

    async getByAuthor(authorId: string) {
        const articles = await ArticleModel.find({
            authorId,
            isDeleted: false
        });

        if (!articles.length) {
            throw new AppError(ArticleMessages.ARTICLE_NOT_FOUND, HttpStatus.NOT_FOUND);
        }

        return articles;
    }

    async create(data: any) {
        const article = new ArticleModel(data);
        return article.save();
    }

    async update(id: string, data: any) {
        const article = await ArticleModel.findByIdAndUpdate(
            id,
            data,
            { new: true }
        );

        if (!article) {
            throw new AppError(ArticleMessages.ARTICLE_NOT_FOUND, HttpStatus.NOT_FOUND);
        }

        return article;
    }

    async softDelete(id: string) {
        const article = await ArticleModel.findByIdAndUpdate(
            id,
            { isDeleted: true },
            { new: true }
        );

        if (!article) {
            throw new AppError(ArticleMessages.ARTICLE_NOT_FOUND, HttpStatus.NOT_FOUND);
        }

        return article;
    }

    async like(articleId: string, userId: string) {
        const article = await ArticleModel.findById(articleId);
        if (!article) {
            throw new AppError(ArticleMessages.ARTICLE_NOT_FOUND, HttpStatus.NOT_FOUND);
        }

        const alreadyLiked = article.likes.some(
            id => id.toString() === userId
        );

        if (alreadyLiked) {
            throw new AppError(ArticleMessages.ARTICLE_ALREADY_LIKED, HttpStatus.BAD_REQUEST);
        }

        article.likes.push(userId as any); // safe, mongoose will cast
        article.dislikes = article.dislikes.filter(
            id => id.toString() !== userId
        );

        await article.save();
        return article;
    }


    async dislike(articleId: string, userId: string) {
        const article = await ArticleModel.findById(articleId);
        if (!article) {
            throw new AppError(ArticleMessages.ARTICLE_NOT_FOUND, HttpStatus.NOT_FOUND);
        }

        const alreadyDisliked = article.dislikes.some(
            id => id.toString() === userId
        );

        if (alreadyDisliked) {
            throw new AppError(ArticleMessages.ARTICLE_ALREADY_DISLIKED, HttpStatus.BAD_REQUEST);
        }

        article.dislikes.push(userId as any);
        article.likes = article.likes.filter(
            id => id.toString() !== userId
        );

        await article.save();
        return article;
    }

}

export default new ArticleService();
