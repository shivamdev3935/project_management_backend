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
import { availableUserRoleEnums, userRoleEnums } from "../utils/constants.js";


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
    //project id req.param
    //check id 
    //if exist then find and 
    //return
    const {projectId} = req.params
    
    const project = await Project.findById(projectId)

    if(!project){
        throw new ApiError(404, "project not found")
    }

    return res
    .status(200)
    .json( new ApiResponse(200, project, "project fetched successfully"))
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
    const {projectId} = req.params
    const project = await Project.findById(projectId)

    if(!project){
        throw new ApiError(404, "project not found")
    }

    const projectMembers = await ProjectMember.aggregate([
        {
            $match: {
                project: new mongoose.Types.ObjectId(projectId)
            }
        }, 
        {
            $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            username: 1, 
                            fullname: 1, 
                            avatar: 1,
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                user: {
                    $arrayElemAt: ["user", 0]
                }
            }
        },
        {
            $project: {
                project: 1,
                user: 1,
                role: 1,
                createdAt: 1,
                updatedAt: 1,
                _id: 0
            }
        }
    ])

    return res.status(200).json(new ApiResponse(200, projectMembers, "members fetched successfully"))
})

const addMemberToProject = asyncHandler(async(req, res) => {
   const {email, role} = req.body
   const {projectId} = req.params

   const user = await User.findOne(email)
   
   if (!user) {
     throw new ApiError(404, "user not found")
   }

   const addMember = await ProjectMember.findByIdAndUpdate(
    {
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(user._id)
    },
    {
        user: new mongoose.Types.ObjectId(user._id),
        project: new mongoose.Types.ObjectId(projectId),
        role: role 
    }, 
    {
        new: true,
        upsert: true   //it is doing when no data is exist then it creat new data
    }
   )

   if(!addMember){
     throw new ApiError(403, "No member added")
   }

   return res
   .status(200)
   .json(new ApiResponse(200, {}, "Adding member successfully"))
})

const updateMemberRole = asyncHandler(async(req, res) => {
    const {projectId, userId} = req.params
    const {newRole} = req.body

    if (!availableUserRoleEnums.includes(newRole)) {
        throw new ApiError(400, "Invalid user role")
    }

    let projectMember = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    })

    if (!projectMember) {
        throw new ApiError(404, "project member not found")
    }

    projectMember = await ProjectMember.findByIdAndUpdate(
        projectMember._id,
        {
            role: newRole
        }, 
        {
            new : true
        }
    )

    return res.status(200)
    .json(new ApiResponse(200, projectMember, "Member role update successfully"))
})

const deleteMember = asyncHandler(async( req, res) => {
    const {projectId, userId} = req.params

    const existMember = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    })

    if (!existMember) {
        throw new ApiError(400, "Member does not exist")
    }

    const deleteMember = await ProjectMember.findByIdAndDelete(existMember._id)
    if (!deleteMember) {
        throw new ApiError(400, "Member deletion failed")
    }

    return res.status(200)
    .json(new ApiResponse(200, {}, "Member deleted successfully"))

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