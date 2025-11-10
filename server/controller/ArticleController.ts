import { Request, Response } from "express";
import { ArticleModel } from "../models/ArticleModel";
import { predefinedCategories, predefinedTags } from "../constants/ArticleOptions";


export const GetAllArticles = async (req: Request, res: Response) => {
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

        const articles = await ArticleModel.find(filter);

        const updatedArticles = articles.map(article => ({
            ...article.toObject(),
            image: article.image ? `${process.env.SERVER_URL}/uploads/${article.image}` : null
        }));

        return res.status(200).json({ articles: updatedArticles });
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
};


export const GetArticleById = async (req: Request, res: Response) => {
    try {
        const articleId = req.params.id;

        if (!articleId) {
            return res.status(400).json({ message: "Article ID is required" });
        }

        const articles = await ArticleModel.find({ authorId: articleId, isDeleted: false });

        if (!articles) {
            return res.status(404).json({ message: "Article not found" });
        }

        const updatedArticles = articles.map(art => {
            art.image = art.image ? `${process.env.SERVER_URL}/uploads/${art.image}` : null;
            return art;
        });

        return res.status(200).json({ articles: updatedArticles });
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Server error", error })
    }
}

export const CreateArticle = async (req: Request, res: Response) => {
    try {
        const { title, content, authorId, tag, category } = req.body;
        const file = req.file;
        console.log(req.body);

        if (!title || !content || !authorId || !tag || !category) {
            console.log("here");
            return res.status(400).json({ message: "All fields are required" });
        }
        if (!predefinedTags.includes(tag)) {
            return res.status(400).json({ message: "Invalid tag" });
        }

        if (!predefinedCategories.includes(category)) {
            return res.status(400).json({ message: "Invalid category" });
        }

        const imageName = file?.filename || null

        const newArticle = new ArticleModel({
            title,
            content,
            authorId,
            tag,
            category,
            image: imageName
        })
        await newArticle.save();

        return res.status(201).json({ message: "Article created successfully", article: newArticle });
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Server error", error })
    }
}



export const DeleteArticle = async (req: Request, res: Response) => {
    try {
        const articleId = req.params.id;

        if (!articleId) {
            return res.status(400).json({ message: "Article ID is required" });
        }
        const deletedArticle = await ArticleModel.findByIdAndUpdate(articleId, { isDeleted: true }, { new: true });
        if (!deletedArticle) {
            return res.status(404).json({ message: "Article not found" });
        }
        return res.status(200).json({ message: "Article deleted successfully", article: deletedArticle });
    } catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}


export const UpdateArticle = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const { title, content, tag, category } = req.body;

        if (!id) {
            return res.status(400).json({ message: "Article ID is required" });
        }

        const updatedArticle = await ArticleModel.findByIdAndUpdate(
            id,
            {
                ...(title && { title }),
                ...(content && { content }),
                ...(tag && { tag }),
                ...(category && { category })
            },
            { new: true }
        );

        if (!updatedArticle) {
            return res.status(404).json({ message: "Article not found" });
        }

        return res.status(200).json({ message: "Article updated successfully", article: updatedArticle });
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Server error", error })
    }
}

export const LikeArticle = async (req: Request, res: Response) => {
    try {
        const { articleId, userId } = req.body;

        console.log(articleId, userId);
        if (!articleId || !userId) {
            return res.status(400).json({ message: "Article ID and User ID are required" });
        }
        const article = await ArticleModel.findById(articleId);
        if (!article) {
            return res.status(404).json({ message: "Article not found" });
        }
        if (article.likes.includes(userId)) {
            return res.status(400).json({ message: "User has already liked this article" });
        }

        article.likes.push(userId);

        article.dislikes = article.dislikes.filter(id => id.toString() !== userId);
        await article.save();

        return res.status(200).json({ message: "Article liked successfully", article });
    } catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}

export const DislikeArticle = async (req: Request, res: Response) => {
    try {
        const { articleId, userId } = req.body;
        if (!articleId || !userId) {
            return res.status(400).json({ message: "Article ID and User ID are required" });
        }
        const article = await ArticleModel.findById(articleId);
        if (!article) {
            return res.status(404).json({ message: "Article not found" });
        }
        if (article.dislikes.includes(userId)) {
            return res.status(400).json({ message: "User has already disliked this article" });
        }
        article.dislikes.push(userId);
        // Remove like if exists
        article.likes = article.likes.filter(id => id.toString() !== userId);
        await article.save();
        return res.status(200).json({ message: "Article disliked successfully", article });
    }
    catch (error) {
        res.status(500).json({ message: "Server error", error })
    }
}