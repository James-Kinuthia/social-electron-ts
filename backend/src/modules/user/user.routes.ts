import { Router } from 'express';
import * as controller from './user.controller.ts';
import { authMiddleware } from '../../middleware/auth.ts';
import { avatar_upload } from '../../lib/upload.ts';

const router = Router();

router.get("/me", authMiddleware, controller.get_user);
router.patch("/me", authMiddleware, controller.update_user);
router.patch("/me/theme", authMiddleware, controller.update_theme);
router.put("/me/avatar", authMiddleware, avatar_upload.single('avatar'), controller.upload_avatar);

export default router;