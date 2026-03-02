import { Router } from "express";
import {
  registerUser,
  verifyEmail,
  resendEmailVerification,
  loginUser,
  logoutUser,
  deleteUser,
  getCurrentUser,
  changePassword,
  forgotPassword,
  resetPassword,
  refreshAccessToken,
  searchUser,
  updateProfile,
} from "../controllers/auth.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import {
  registerUserValidator,
  loginUserValidator,
  changePasswordValidator,
  forgotPasswordValidator,
  resendEmailVerificationValidator,
  resetPasswordValidator,
  refreshAccessTokenValidator,
  searchUserValidator,
  updateProfileValidator,
} from "../validators/index.js";
import { validate } from "../middlewares/validate.middlewares.js";

const router = Router();

router.post("/register", registerUserValidator, validate, registerUser);
router.get("/verify-email", verifyEmail);
router.post(
  "/resend-verification",
  resendEmailVerificationValidator,
  validate,
  resendEmailVerification,
);
router.post("/login", loginUserValidator, validate, loginUser);
router.post("/logout", verifyJWT, validate, logoutUser);
router.get("/current-user", verifyJWT, validate, getCurrentUser);
router.patch(
  "/update-profile",
  verifyJWT,
  updateProfileValidator,
  validate,
  updateProfile,
);
router.post(
  "/change-password",
  verifyJWT,
  changePasswordValidator,
  validate,
  changePassword,
);
router.post(
  "/forgot-password",
  forgotPasswordValidator,
  validate,
  forgotPassword,
);
router.post("/reset-password", resetPasswordValidator, validate, resetPassword);
router.post(
  "/refresh-access-token",
  refreshAccessTokenValidator,
  validate,
  refreshAccessToken,
);
router.get(
  "/search-user",
  verifyJWT,
  searchUserValidator,
  validate,
  searchUser,
);

router.delete("/delete-account", verifyJWT, deleteUser);

export default router;
