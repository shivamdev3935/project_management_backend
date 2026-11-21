import ApiError from "../utils/api-error.js";
import ApiResponse from "../utils/api-response.js";
import asyncHandler from "../utils/async-handler.js";
import { User } from "../models/user.models.js";
import { ProjectMember } from "../models/projectMember.models.js";
import {
   emailVerficationMailgenContent,
   forgotPasswordMailgenContent,
   sendEmail,
} from "../utils/mail.js";
import { Project } from "../models/project.models.js";
import mongoose from "mongoose";
import { userRoleEnums } from "../utils/constants.js";


const getProjects = asyncHandler(async(req, res) => {
   const projects = await ProjectMember.aggregate([
     {
        $match: {
            user: new mongoose.Types.ObjectId(req.user._id)
        }
     },
     {
        $lookup: {
            from: "projects", //its also see in dbs not in models
            localField: "project",
            foreignField: "_id",
            as: "project_details",
            pipeline: [
                {
                    $lookup: {
                        from: "projectMembers",
                        localField: "_id",
                        foreignField: "project",
                        as: "projectMember_details"
                    }
                },
                {
                    $addFields: {
                        $size: "$projectMember_details"
                    }
                }
            ]
        }

     },
     {
        $unwind: "$project_details"
     }
   ])

   return res.status(200).json(
    new ApiResponse(200, projects, "project fetched successfully")
   )
})

const createProject = asyncHandler(async(req, res) => {
   const {name, description} = req.body

   const project = await Project.create({
      name,
      description,
      createdBy: new mongoose.Types.ObjectId(req.user._id)
   })

   await ProjectMember.create({
     user: new mongoose.Types.ObjectId(req.user._id),
     project: new mongoose.Types.ObjectId(project._id),
     role: userRoleEnums.ADMIN
   })

   if (!project) {
     throw new ApiError(401, "project creation failed")
   }

   return res
   .status(201)
   .json(new ApiResponse(201, project, "Project created successfully"))
})

const getProjectById = asyncHandler(async(req, res) => {

})

const updateProject = asyncHandler(async (req, res) => {
   const {name, description} = req.body
   const {projectId} = req.params

   const updateProject = await Project.findByIdAndUpdate(
    projectId,
    {
        name,
        description 
    },
    {
        new: true
    }
   )

   if (!updateProject) {
     throw new ApiError(404, "page not found")
   }

   return res
   .status(200)
   .json(new ApiResponse(200, updateProject, "project update successfully"))
})

const deleteProject = asyncHandler(async(req, res) => {
    const {projectId} = req.params

    const delProject = await Project.findByIdAndDelete(projectId)

    if (!delProject) {
        throw new ApiError(400, "Invalid project")
    }
    
    return res
    .status(200)
    .json(new ApiResponse(200, delProject, "project deleted successfully"))

})

const getProjectMembers = asyncHandler(async(req, res) => {
})

const addMemberToProject = asyncHandler(async(req, res) => {

})

const updateMemberRole = asyncHandler(async(req, res) => {

})

const deleteMember = asyncHandler(async( req, res) => {

})

export{
    getProjects,
    createProject,
    deleteMember,
    deleteProject,
    getProjectById,
    updateMemberRole,
    getProjectMembers,
    updateProject,
    updateMemberRole,
    addMemberToProject
}