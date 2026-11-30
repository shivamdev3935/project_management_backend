import ApiError from "../utils/api-error.js";
import ApiResponse from "../utils/api-response.js";
import asyncHandler from "../utils/async-handler.js";
import { User } from "../models/user.models.js";
import { ProjectMember } from "../models/projectMember.models.js";
import { Project } from "../models/project.models.js";
import mongoose, { mongo } from "mongoose";
import { availableUserRoleEnums, userRoleEnums } from "../utils/constants.js";
import { Task } from "../models/task.models.js";

const getTasks = asyncHandler(async(req, res) => {
    const {projectId} = req.params

    const project = await Project.findById(projectId)

    if (!project) {
        throw new ApiError(400, "Project not found")
    }

    const tasks = await Task.find({
        project: new mongoose.Types.ObjectId(projectId)
    }).populate("assignedTo", " avatar username fullname")

    if (!tasks) {
        throw new ApiError(400, "task not found")
    }

    return res.status(200)
      .json(new ApiResponse(200, tasks, "Task found successfully"))

})

const createTask = asyncHandler(async(req, res) => {
    const {projectId} = req.params
    const {title, description, assignedTo, status} = req.body

    const project = await Project.findById(projectId)
    if(!project){
        throw new ApiError(400, "project not found")
    }

    const files = req.files || []
     const attachment = files.map((file) => {
        return{
            url: `${process.env.SERVER_URL}/images/${file.originalname}`,
            mimetype: file.mimetype,
            size: file.size
        }
    })

    const task = await Task.create({
        title,
        description,
        assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined,
        project: new mongoose.Types.ObjectId(projectId),
        status,
        attachment,
        assignedBy: new mongoose.Types.ObjectId(req.user._id)    
    })

    if (!task) {
        throw new ApiError(400, "task creation failed")
    }

    return res
      .status(200)
      .json(new ApiResponse(200, task, "Task created successfully"))   

})

const getTaskById = asyncHandler(async(req, res) => {
    const {taskId} = req.params
    const task = await Task.aggregate([
        {
            $match: new mongoose.Types.ObjectId(taskId) 
        },
        {
            $lookup: {
                from: "users",
                localField: "assignedTo",
                foreignField: "_id",
                as: "assignedTo",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            username: 1,
                            fullname: 1,
                            avatar: 1
                        }
                    }
                ]
            }
        }, 
        {
            $lookup: {
                from: "subTasks",
                localField: "_id",
                foreignField: "task",
                as: "subtasks", 
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "createdBy",
                            foreignField: "_id",
                            as: "users"
                        }
                    },
                    {
                        $unwind: "$users"
                    },
                    {
                        $project: {
                            username: 1,
                            fullname: 1,
                            _id: 1, 
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: "$subtasks"
        },
               
    ])

    if (!task || task.length === 0) {
        throw new ApiError(404, "task not found")
    }

    return res.status(200).json(new ApiResponse(200, task, "task found successfully"))
})

const updateTask = asyncHandler(async(req, res) => {
    //get tasks
})

const deleteTask = asyncHandler(async(req, res) => {
    //get tasks
})

const createSubTask = asyncHandler(async(req, res) => {
    //get tasks
})

const updateSubtask = asyncHandler(async(req, res) => {
    //get tasks
})

const deleteSubtask = asyncHandler(async(req, res) => {
    //get tasks
})


export {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  createSubTask,
  updateSubtask,
  deleteSubtask
}