import { body, param, query } from "express-validator";
import { User } from "../models/user.models.js";
import ApiError from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { isValidObjectId } from "mongoose";
import { UserRolesEnum, AvailableUserRole } from "../utils/constants.js";
import { validate } from "../middlewares/validate.middlewares.js";

const registerUserValidator = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be between 3 and 30 characters long")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Full name must be between 2 and 50 characters long"),
  validate,
];

const loginUserValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  body("password").trim().notEmpty().withMessage("Password is required"),
  validate,
];

const changePasswordValidator = [
  body("oldPassword").trim().notEmpty().withMessage("Old password is required"),
  body("newPassword")
    .trim()
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters long"),
  validate,
];

const forgotPasswordValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  validate,
];

const resendEmailVerificationValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  validate,
];

const resetPasswordValidator = [
  body("verificationToken")
    .trim()
    .notEmpty()
    .withMessage("Verification token is required"),
  body("newPassword")
    .trim()
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters long"),
  validate,
];

const refreshAccessTokenValidator = [
  body("refreshToken")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Refresh token must not be empty if provided"),
  validate,
];

const updateProfileValidator = [
  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Full name must be between 2 and 50 characters long"),
  body("email").optional().trim().isEmail().withMessage("Invalid email format"),
  validate,
];

const searchUserValidator = [
  query("search").trim().notEmpty().withMessage("Search query is required"),
  validate,
];

const createProjectValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("dueDate")
    .notEmpty()
    .withMessage("Due date is required")
    .isISO8601()
    .withMessage("Invalid date format (ISO8601 required)")
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error("Due date cannot be in the past");
      }
      return true;
    }),
  body("status").optional().isIn(["pending", "in-progress", "completed"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
  validate,
];

const updateProjectValidator = [
  param("projectId").isMongoId().withMessage("Invalid Project ID"),
  body("title").optional().trim().notEmpty(),
  body("description").optional().trim().notEmpty(),
  body("status").optional().isIn(["pending", "in-progress", "completed"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
];

const projectIdValidator = [
  param("projectId").isMongoId().withMessage("Invalid Project ID format"),
];

const addMemberValidator = [
  param("projectId").isMongoId().withMessage("Invalid Project ID"),
  body("userId").isMongoId().withMessage("Invalid User ID format"),
  body("role")
    .notEmpty()
    .isIn([UserRolesEnum.PROJECT_ADMIN, UserRolesEnum.MEMBER])
    .withMessage("Invalid role type"),
];

const changeRoleValidator = [
  param("projectId").isMongoId().withMessage("Invalid Project ID"),
  body("userId").isMongoId().withMessage("Invalid User ID"),
  body("newRole")
    .isIn([UserRolesEnum.PROJECT_ADMIN, UserRolesEnum.MEMBER])
    .withMessage("Must provide a valid new role"),
];

const taskAssignmentValidator = [
  body("assignedTo").optional().isArray().withMessage("Assigned users must be an array"),
  body("assignedTo.*").isMongoId().withMessage("Invalid assigned user ID"),
];

const createTaskValidator = [
  ...taskAssignmentValidator,
  body("status").optional().isIn(["pending", "in-progress", "completed"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("dueDate")
    .notEmpty()
    .withMessage("Due date is required")
    .isISO8601()
    .withMessage("Invalid date format (ISO8601 required)")
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error("Due date cannot be in the past");
      }
      return true;
    }),
];

const updateTaskValidator = [
  ...taskAssignmentValidator,
  body("dueDate").optional().isISO8601({ strict: true }).withMessage("Invalid due date"),
  param("taskId").isMongoId().withMessage("Invalid Task ID"),
  body("title").optional().trim().notEmpty(),
  body("description").optional().trim().notEmpty(),
  body("status").optional().isIn(["pending", "in-progress", "completed"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
];

const taskIdValidator = [
  param("taskId").isMongoId().withMessage("Invalid Task ID format"),
];

export {
  registerUserValidator,
  loginUserValidator,
  changePasswordValidator,
  forgotPasswordValidator,
  resendEmailVerificationValidator,
  resetPasswordValidator,
  refreshAccessTokenValidator,
  searchUserValidator,
  updateProfileValidator,
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
  addMemberValidator,
  changeRoleValidator,
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
};
