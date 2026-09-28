import mongoose, {Schema} from "mongoose";
import { taskStatusEnums, availableTaskStatusEnums } from "../utils/constants";

const taskSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: String,
    project: {
        type: Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },
    assignTo: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    }, 
    assignBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: availableTaskStatusEnums,
        default: taskStatusEnums.TODO
    },
    attachment: [
        {
            url: String,
            mimetype: String,
            size: Number
        },
        
    ],
    default: []

}, {timestamps: true })

export const Task = mongoose.model("Task", taskSchema)