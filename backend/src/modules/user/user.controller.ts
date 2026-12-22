import * as service from './user.service.ts';
import type { UserResponse, UserRow } from '../../types/index.ts';
import type { Request, Response } from 'express';
import { sendSuccess, asyncWrapper } from '../../utils/async_wrapper.ts';
import type { Session } from '../../lib/auth.ts';
import { detectImage } from '../../lib/upload.ts';

/**
 * @GET current logged in user from the better auth session
 * @param -> user_id(string)
 * @data -> UserResponse object
  */
export const get_user = asyncWrapper(async (req: Request, res: Response) => {
    const current_user: UserResponse = await service.find_user(req.user!.id);
    sendSuccess(res, current_user, 200, `Current user details retrieved  on ${new Date().getDate()} at ${new Date().getTime()}`);
});


/**
 * @PUT new user details for an update request
 * @param -> user_id
 * @data -> Partial<UserRequest> object
  */
export const update_user = asyncWrapper(async (req: Request, res: Response) => {
    const { first_name, last_name } = req.body;
    const updated_user = await service.update_credentials(req.user!.id, first_name, last_name);
    sendSuccess(res, updated_user, 201, `User details updated on ${new Date().getDate()} at ${new Date().getTime()}`)
});

/**
 * @PUT a user upload
 * @param -> user_id(string) & avatar
 * @data -> UserResponse['avatar']
  */
export const upload_avatar = asyncWrapper(async (req: Request, res: Response) => {
    const file_type = req.file && detectImage(req.file.buffer);
    if (!req.file || !file_type) {
        return void res.status(400).json({
            success: false,
            message: "Send a JPEG, PNG or WebP image",
            error: "BAD_FILE",
        });
    }

    const user_id: string = req.user!.id;
    const updated_user = await service.upload_photo(user_id, req.file.buffer, file_type);
    sendSuccess(res, updated_user, 200, "Avatar updated");
});

/**
 * @PUT a new theme preference
 * @param -> user_id
 * @data -> Partial<UserResponse['theme']>
  */
export const update_theme = asyncWrapper(async (req: Request, res: Response) => {
    const theme_preference = req.body?.theme as UserRow['theme'];
    const { user } = res.locals.session as Session;
    const updated_theme = await service.update_preferred_theme(user.id, theme_preference);

    sendSuccess(res, updated_theme, 200, `${updated_theme} theme applied`);
});