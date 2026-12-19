import asyncHandler from "../utils/async-handler.js";
import ApiError from "../utils/api-error.js";
import {ProjectMember} from "../models/projectMember.models.js";
import mongoose from "mongoose";

export const validateProjectPermission = (roles = []) => {
   return asyncHandler(async (req, _, next) => {
      const {projectId} = req.params;

      if (!projectId) {
         throw new ApiError(400, "project invalid");
      }

      const project = await ProjectMember.findOne({
         project: new mongoose.Types.ObjectId(projectId),
         user: new mongoose.Types.ObjectId(req.user._id),
      });

      if (!project) {
         throw new ApiError(404, "project not exist");
      }

      const givenRole = project?.role;

      req.user.role = givenRole;

      if (!roles.includes(givenRole)) {
         throw new ApiError(403, "you can not permission to do this tasks");
      }

      next();
   });
};  
