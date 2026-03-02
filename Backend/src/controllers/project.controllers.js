import { Project } from "../models/project.models.js";
import { User } from "../models/user.models.js";
import { Task } from "../models/task.models.js";
import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import mongoose from "mongoose";
import { UserRolesEnum, AvailableUserRole } from "../utils/constants.js";

const createProject = asyncHandler(async (req, res) => {
  const { title, dueDate, description, status, priority } = req.body;

  if (!title || !dueDate || !description) {
    throw new ApiError(400, "All fields are required");
  }

  const project = await Project.create({
    title,
    dueDate,
    description,
    status: status || "pending",
    priority: priority || "medium",
    createdBy: req.user._id,
    members: [
      {
        user: req.user._id,
        role: UserRolesEnum.ADMIN,
      },
    ],
  });

  return res
    .status(201)
    .json(new ApiResponse(201, project, "Project created successfully"));
});

const updateProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  if (!projectId) {
    throw new ApiError(400, "Project ID is required");
  }
  const restrictedFields = ["_id", "createdBy", "createdAt", "updatedAt"];

  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  Object.keys(req.body).forEach((key) => {
    if (!restrictedFields.includes(key)) {
      project[key] = req.body[key];
    }
  });

  const updatedProject = await project.save();

  return res
    .status(200)
    .json(new ApiResponse(200, updatedProject, "Project updated successfully"));
});

const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    $or: [{ createdBy: req.user._id }, { "members.user": req.user._id }],
  }).populate("members.user", "fullName username email");

  return res
    .status(200)
    .json(new ApiResponse(200, projects, "Projects fetched successfully"));
});

const getProjectsById = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  if (!projectId) {
    throw new ApiError(400, "Project ID is required");
  }

  const project = await Project.findById(projectId).populate(
    "members.user",
    "fullName username email",
  );

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, project, "Project fetched successfully"));
});

const deleteProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  if (!projectId) {
    throw new ApiError(400, "Project ID is required");
  }

  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  await Task.deleteMany({ project: projectId });
  await project.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Project deleted successfully"));
});

const addMemberToProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { userId, role } = req.body;

  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found");

  const isAlreadyMember = project.members.find(
    (m) => m.user.toString() === userId,
  );
  if (isAlreadyMember) throw new ApiError(400, "User is already a member");

  project.members.push({
    user: userId,
    role,
  });
  await project.save();
  const updatedProject = await Project.findById(projectId).populate(
    "members.user",
    "fullName username email",
  );

  return res
    .status(200)
    .json(new ApiResponse(200, updatedProject, "Member added"));
});

const removeMemberFromProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { userId } = req.body;

  if (!projectId) {
    throw new ApiError(400, "Project Id is missing");
  }
  if (!userId) {
    throw new ApiError(400, "User Id is required");
  }
  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  const initialMemberCount = project.members.length;
  project.members = project.members.filter(
    (member) => member.user.toString() !== userId,
  );
  const updatedProject = await project.save();
  if (initialMemberCount === project.members.length) {
    throw new ApiError(400, "User is not a member");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, updatedProject, "Member removed successfully"));
});

const changeMemberRole = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { userId, newRole } = req.body;

  if (!projectId) {
    throw new ApiError(400, "Project Id is missing");
  }
  if (!userId) {
    throw new ApiError(400, "User Id is required");
  }
  if (!newRole) {
    throw new ApiError(400, "New role is required");
  }
  if (!AvailableUserRole.includes(newRole)) {
    throw new ApiError(400, "Invalid role");
  }
  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  const initialMemberCount = project.members.length;
  project.members = project.members.map((member) => {
    if (member.user.toString() === userId) {
      member.role = newRole;
    }
    return member;
  });
  const updatedProject = await project.save();
  if (initialMemberCount === project.members.length) {
    throw new ApiError(400, "User is not a member");
  }
  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedProject, "Member role changed successfully"),
    );
});

const getProjectMembers = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const project = await Project.findById(projectId).populate(
    "members.user",
    "fullName username email",
  );

  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  const projectMembers = project.members;

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        projectMembers,
        "Project Members fetched successfully",
      ),
    );
});

export {
  createProject,
  updateProject,
  getProjects,
  getProjectsById,
  deleteProject,
  addMemberToProject,
  removeMemberFromProject,
  changeMemberRole,
  getProjectMembers,
};
