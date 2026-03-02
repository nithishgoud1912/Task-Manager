import mongoose from "mongoose";
import { User } from "./user.models.js";
import { Task } from "./task.models.js";
import { UserRolesEnum } from "../utils/constants.js";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    tasks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task",
      },
    ],
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: UserRolesEnum,
          default: UserRolesEnum.MEMBER,
        },
      },
    ],
  },
  { timestamps: true },
);

export const Project = mongoose.model("Project", projectSchema);
