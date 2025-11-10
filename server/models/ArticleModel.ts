import mongoose, { Schema } from "mongoose";
import { predefinedCategories, predefinedTags } from "../constants/ArticleOptions";


const articleSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true
    },
    tag: {
        type: String,
        enum: predefinedTags,
        required: true
    },
    category: {
        type: String,
        enum: predefinedCategories,
        required: true
    },
    likes: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'User',
        default: []
    },
    dislikes: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'User',
        default: []
    },
    isDeleted : {
        type: Boolean,
        default: false
    },
    image: {
        type: String,
        required: false
    }
}, { timestamps: true })


export const ArticleModel = mongoose.model('Article', articleSchema);
