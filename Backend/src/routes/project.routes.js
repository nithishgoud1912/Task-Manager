import { Router } from "express";
import {
  createProject,
  updateProject,
  getProjects,
  getProjectsById,
  deleteProject,
  addMemberToProject,
  removeMemberFromProject,
  changeMemberRole,
  getProjectMembers,
} from "../controllers/project.controllers.js";
import {
  verifyJWT,
  checkProjectPermission,
} from "../middlewares/auth.middlewares.js";
import {
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
  addMemberValidator,
  changeRoleValidator,
} from "../validators/index.js";
import { UserRolesEnum } from "../utils/constants.js";
import { validate } from "../middlewares/validate.middlewares.js";

const router = Router();

router.use(verifyJWT);

router
  .route("/")
  .get(getProjects)
  .post(createProjectValidator, validate, createProject);

router
  .route("/:projectId")
  .get(
    projectIdValidator,
    validate,
    checkProjectPermission([
      UserRolesEnum.ADMIN,
      UserRolesEnum.PROJECT_ADMIN,
      UserRolesEnum.MEMBER,
    ]),
    getProjectsById,
  )
  .patch(
    updateProjectValidator,
    validate,
    checkProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
    updateProject,
  )
  .delete(
    projectIdValidator,
    validate,
    checkProjectPermission([UserRolesEnum.ADMIN]),
    deleteProject,
  );

router
  .route("/:projectId/members")
  .get(
    projectIdValidator,
    validate,
    checkProjectPermission([
      UserRolesEnum.ADMIN,
      UserRolesEnum.PROJECT_ADMIN,
      UserRolesEnum.MEMBER,
    ]),
    getProjectMembers,
  )
  .post(
    addMemberValidator,
    validate,
    checkProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
    addMemberToProject,
  )
  .patch(
    changeRoleValidator,
    validate,
    checkProjectPermission([UserRolesEnum.ADMIN]),
    changeMemberRole,
  );

router
  .route("/:projectId/members/remove")
  .post(
    projectIdValidator,
    validate,
    checkProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
    removeMemberFromProject,
  );

export default router;
