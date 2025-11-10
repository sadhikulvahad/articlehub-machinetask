import mongoose, { Schema } from "mongoose";


const UserSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    phone: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    firstName: {
        type: String,
        required: false
    },
    lastName: {
        type: String,
        required: false
    },
    dateOfBirth: {
        type: Date,
        required: false
    },
    blockedArticles: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Article',
        default: []
    }
}, { timestamps: true })

export const UserModel = mongoose.model('User', UserSchema)