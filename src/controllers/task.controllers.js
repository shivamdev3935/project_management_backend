import ApiError from "../utils/api-error.js";
import ApiResponse from "../utils/api-response.js";
import asyncHandler from "../utils/async-handler.js";
import { User } from "../models/user.models.js";
import { ProjectMember } from "../models/projectMember.models.js";
import { Project } from "../models/project.models.js";
import mongoose from "mongoose";
import { availableUserRoleEnums, userRoleEnums } from "../utils/constants.js";

const getTasks = asyncHandler(async(req, res) => {
    //get tasks
})

const createTask = asyncHandler(async(req, res) => {
    //get tasks
})

const getTaskById = asyncHandler(async(req, res) => {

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