import { Project } from "../models/project.models.js";
import { User } from "../models/user.models.js";
import { Task } from "../models/task.models.js";
import ApiResponse from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import ApiError from "../utils/api-error.js";
import mongoose from "mongoose";
import { UserRolesEnum, AvailableUserRole } from "../utils/constants.js";

const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, assignedTo } =
    req.body;
  const { projectId } = req.params;
  const createdBy = req.user._id;

  // 1. Basic validation
  if (!title || !dueDate) {
    throw new ApiError(400, "Title and Due Date are required");
  }

  // 2. Check if project exists
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  // 3. CRITICAL: Validate that assigned users are actually project members
  if (assignedTo && assignedTo.length > 0) {
    const projectMemberIds = project.members.map((m) => m.user.toString());
    const isValidAssignment = assignedTo.every((id) =>
      projectMemberIds.includes(id),
    );

    if (!isValidAssignment) {
      throw new ApiError(
        400,
        "One or more assigned users are not members of this project",
      );
    }
  }

  // 4. Create the Task
  const task = await Task.create({
    title,
    description,
    status: status || "pending",
    priority: priority || "medium",
    dueDate,
    project: projectId,
    assignedTo: assignedTo || [],
    createdBy,
  });

  // 5. SYNC: Add task ID to the Project's task array
  project.tasks.push(task._id);
  await project.save();

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        task,
        "Task created and linked to project successfully",
      ),
    );
});

const updateTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, assignedTo } =
    req.body;
  const task = req.task;

  if (assignedTo && assignedTo.length > 0) {
    const projectMemberIds = task.project.members.map((m) => m.user.toString());
    const isValid = assignedTo.every((id) => projectMemberIds.includes(id));

    if (!isValid) {
      throw new ApiError(400, "Assigned users must be project members");
    }
    task.assignedTo = assignedTo;
  }

  if (title) task.title = title;
  if (description) task.description = description;
  if (status) task.status = status;
  if (priority) task.priority = priority;
  if (dueDate) task.dueDate = dueDate;

  await task.save();

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task updated successfully"));
});

const getTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { status, priority, page = 1, limit = 10 } = req.query;

  // Create a filter object
  const filter = { project: projectId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  // Execute query with pagination
  const tasks = await Task.find(filter)
    .sort({ createdAt: -1 }) // Newest first
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .populate("assignedTo", "fullName username email");

  const total = await Task.countDocuments(filter);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        tasks,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        totalTasks: total,
      },
      "Tasks fetched successfully",
    ),
  );
});

const getTasksById = asyncHandler(async (req, res) => {
  // If checkTaskPermission middleware is used, the task is already in req.task
  const task =
    req.task ||
    (await Task.findById(req.params.taskId).populate(
      "assignedTo createdBy",
      "fullName username email",
    ));

  if (!task) throw new ApiError(404, "Task not found");

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task fetched successfully"));
});

const deleteTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;

  const task = req.task || (await Task.findById(taskId));
  if (!task) throw new ApiError(404, "Task not found");

  const projectId = task.project;

  // Atomic update: Remove task reference from Project
  await Project.findByIdAndUpdate(projectId, {
    $pull: { tasks: taskId },
  });

  await task.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Task deleted and project synced"));
});

const getTaskMembers = asyncHandler(async (req, res) => {
  const task = req.task;
  const members = await User.find({
    _id: { $in: task.assignedTo },
  }).select("fullName username email");
  return res
    .status(200)
    .json(new ApiResponse(200, members, "Task members fetched successfully"));
});

export {
  createTask,
  updateTask,
  getTasks,
  getTasksById,
  deleteTask,
  getTaskMembers,
};
