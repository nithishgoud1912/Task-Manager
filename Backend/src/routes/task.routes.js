import { Router } from "express";
import {
  createTask,
  updateTask,
  getTasks,
  getTasksById,
  deleteTask,
  getTaskMembers,
} from "../controllers/task.controllers.js";
import {
  verifyJWT,
  checkProjectPermission,
  checkTaskPermission,
} from "../middlewares/auth.middlewares.js";
import {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
  projectIdValidator,
} from "../validators/index.js";
import { UserRolesEnum } from "../utils/constants.js";
import { validate } from "../middlewares/validate.middlewares.js";

const router = Router();

router.use(verifyJWT);

router
  .route("/project/:projectId")
  .post(
    projectIdValidator,
    createTaskValidator,
    validate,
    checkProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
    createTask,
  )
  .get(
    projectIdValidator,
    validate,
    checkProjectPermission([
      UserRolesEnum.ADMIN,
      UserRolesEnum.PROJECT_ADMIN,
      UserRolesEnum.MEMBER,
    ]),
    getTasks,
  );

router
  .route("/:taskId")
  .get(
    taskIdValidator,
    validate,
    checkTaskPermission([UserRolesEnum.ADMIN, UserRolesEnum.MEMBER]),
    getTasksById,
  )
  .patch(
    updateTaskValidator,
    validate,
    checkTaskPermission([UserRolesEnum.ADMIN, UserRolesEnum.MEMBER]),
    updateTask,
  )
  .delete(
    taskIdValidator,
    validate,
    checkTaskPermission([UserRolesEnum.ADMIN]),
    deleteTask,
  );

router
  .route("/:taskId/members")
  .get(
    taskIdValidator,
    validate,
    checkTaskPermission([UserRolesEnum.ADMIN, UserRolesEnum.MEMBER]),
    getTaskMembers,
  );

export default router;
