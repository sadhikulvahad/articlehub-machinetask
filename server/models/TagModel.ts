import mongoose, { Schema } from "mongoose";


const tagSchema = new Schema({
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


export const TagModel = mongoose.model('Tag', tagSchema);