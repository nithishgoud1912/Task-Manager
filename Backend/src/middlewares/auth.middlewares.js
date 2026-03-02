import { User } from "../models/user.models.js";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/async-handler.js";
import ApiError from "./../utils/api-error.js";
import { Project } from "../models/project.models.js";
import { Task } from "../models/task.models.js";
import { UserRolesEnum } from "../utils/constants.js";

const verifyJWT = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      throw new ApiError(401, "Unauthorized");
    }
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedToken._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -passwordResetToken -passwordResetTokenExpiry",
    );
    if (!user) {
      throw new ApiError(401, "Unauthorized");
    }
    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, "Unauthorized");
  }
});

const checkProjectPermission = (allowedRoles = []) => {
  return asyncHandler(async (req, res, next) => {
    const { projectId } = req.params;
    const userId = req.user?._id;

    if (!projectId) {
      throw new ApiError(400, "Project ID is required");
    }

    const project = await Project.findById(projectId);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    const memberRecord = project.members.find(
      (m) => m.user.toString() === userId.toString(),
    );

    const isCreator = project.createdBy.toString() === userId.toString();
    const userRole = isCreator ? UserRolesEnum.ADMIN : memberRecord?.role;

    if (!isCreator && !memberRecord) {
      throw new ApiError(403, "You are not a member of this project");
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      throw new ApiError(
        403,
        `Access denied. Requires one of: ${allowedRoles.join(", ")}`,
      );
    }

    req.project = project;
    next();
  });
};

const checkTaskPermission = (allowedRoles = []) => {
  return asyncHandler(async (req, res, next) => {
    const { taskId } = req.params;
    const userId = req.user?._id;

    if (!taskId) {
      throw new ApiError(400, "Task ID is required");
    }

    const task = await Task.findById(taskId).populate("project");
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    const project = task.project;
    const isTaskCreator = task.createdBy.toString() === userId.toString();
    const isAssignee = task.assignedTo.some(
      (id) => id.toString() === userId.toString(),
    );

    const projectMemberRecord = project.members.find(
      (m) => m.user.toString() === userId.toString(),
    );
    const isProjectCreator = project.createdBy.toString() === userId.toString();
    const isProjectAdmin =
      projectMemberRecord?.role === UserRolesEnum.PROJECT_ADMIN;

    let effectiveRole = "";

    if (isProjectCreator || isProjectAdmin || isTaskCreator) {
      effectiveRole = UserRolesEnum.ADMIN;
    } else if (isAssignee) {
      effectiveRole = UserRolesEnum.MEMBER;
    }

    if (!effectiveRole) {
      throw new ApiError(403, "You do not have permission to access this task");
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(effectiveRole)) {
      throw new ApiError(403, "Access denied for this task");
    }

    req.task = task;
    next();
  });
};

export { verifyJWT, checkProjectPermission, checkTaskPermission };
