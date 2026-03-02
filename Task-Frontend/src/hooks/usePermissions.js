import { useMemo } from "react";
import useAuthStore from "../store/authStore";

/**
 * Custom hook for role-based permissions
 * Implements the permission matrix from API documentation
 */
const usePermissions = (project = null) => {
  const user = useAuthStore((state) => state.user);

  const permissions = useMemo(() => {
    if (!user || !project) {
      return {
        canViewProject: false,
        canEditProject: false,
        canDeleteProject: false,
        canAddMembers: false,
        canRemoveMembers: false,
        canChangeMemberRoles: false,
        canViewTasks: false,
        canCreateTask: false,
        canEditTask: false,
        canDeleteTask: false,
        userRole: null,
        isAdmin: false,
        isProjectAdmin: false,
        isMember: false,
      };
    }

    // Find user's role in the project
    const member = project.members?.find(
      (m) => m.user._id === user._id || m.user === user._id,
    );

    const userRole = member?.role || null;
    const isAdmin = userRole === "admin";
    const isProjectAdmin = userRole === "project_admin";
    const isMember = userRole === "member";

    return {
      // Project permissions
      canViewProject: isAdmin || isProjectAdmin || isMember,
      canEditProject: isAdmin || isProjectAdmin,
      canDeleteProject: isAdmin,

      // Member management permissions
      canAddMembers: isAdmin || isProjectAdmin,
      canRemoveMembers: isAdmin || isProjectAdmin,
      canChangeMemberRoles: isAdmin,

      // Task permissions
      canViewTasks: isAdmin || isProjectAdmin || isMember,
      canCreateTask: isAdmin || isProjectAdmin,
      canEditTask: isAdmin || isProjectAdmin, // Members can edit their own tasks (checked separately)
      canDeleteTask: isAdmin,

      // Role info
      userRole,
      isAdmin,
      isProjectAdmin,
      isMember,
    };
  }, [user, project]);

  /**
   * Check if user can edit a specific task
   * Members can edit tasks they created or are assigned to
   */
  const canEditSpecificTask = (task) => {
    if (!user || !task) return false;

    if (permissions.isAdmin || permissions.isProjectAdmin) {
      return true;
    }

    if (permissions.isMember) {
      // Check if user created the task
      const isCreator =
        task.createdBy === user._id || task.createdBy?._id === user._id;

      // Check if user is assigned to the task
      const isAssigned = task.assignedTo?.some(
        (assignee) => assignee === user._id || assignee?._id === user._id,
      );

      return isCreator || isAssigned;
    }

    return false;
  };

  return {
    ...permissions,
    canEditSpecificTask,
  };
};

export default usePermissions;
