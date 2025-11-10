import mongoose, { Schema } from "mongoose";


const categorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: false
    }
}, { timestamps: true })


export const CategoryModel = mongoose.model('Category', categorySchema);