import { Router } from "express";
import {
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
} from "../controllers/project.controllers.js";
import { validate } from "../middlewares/validator.middlewares.js";
import {
   createProjectValidator,
   addMemberToProjectValidator
} from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { validateProjectPermission } from "../middlewares/project.middlewares.js";
import { availableUserRoleEnums, userRoleEnums } from "../utils/constants.js";

const router = Router()

router.use(verifyJWT)

router.route("/")
      .get(getProjects)
      .post(createProjectValidator(), validate, createProject)

router
    .route("/:projectId")
    .get(
        validateProjectPermission(availableUserRoleEnums), 
        getProjectById
    )
    .put(
        validateProjectPermission([
           userRoleEnums.ADMIN, 
           userRoleEnums.PROJECT_ADMIN
        ]), 
        createProjectValidator(), 
           validate,
           updateProject
    )
    .delete(
        validateProjectPermission([userRoleEnums.ADMIN]), 
        deleteProject
    )

router
    .route("/:projectId/members")
    .get(getProjectMembers)
    .post(
        validateProjectPermission([userRoleEnums.ADMIN]),
        addMemberToProjectValidator(), 
        validate,
    )

router
    .route("/:projectId/members/:userId")
    .put(
        validateProjectPermission([userRoleEnums.ADMIN]), 
        addMemberToProjectValidator(),
        validate,
        updateMemberRole
    )
    .delete(
        validateProjectPermission([userRoleEnums.ADMIN]),
        deleteMember
    )


export default router;