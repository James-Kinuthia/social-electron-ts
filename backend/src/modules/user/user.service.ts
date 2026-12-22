import { ApiError } from '../../utils/api_error.ts';
import db, { queryWithRetry } from '../../config/db.ts';
import type { UserResponse } from '../../types/users.ts';
import { randomUUID } from 'node:crypto';
import { delete_object, put_object, signed_read_url } from '../../config/storage.ts';

/**
 * @GET current user
 * better auth handles signup and signin.I don't have to write the auth module or worry about signing up
 * @param -> user_id(string)
 * @data -> UserResponse
  */
export async function find_user(user_id: string): Promise<UserResponse> {
  // fetch the entire user details without sorting from the table as an array
  const fetch_user = await queryWithRetry(() => db<UserResponse[]>`SELECT * FROM users WHERE id = ${user_id}`);
  if (fetch_user.length === 0) throw new ApiError("User not found. Please reauthenticate", 404);

  // return the user as a single entry
  const user = fetch_user[0];
  if (!user) throw new ApiError("User not found. Please reauthenticate", 404);
  return {
    ...user,
    avatar: user.avatar ? await signed_read_url(user.avatar) : null,
  };
};

/**
 * @POST a new profile image upload to the social-express buckets
 * @param -> user_id(string)
 * @data -> avatar(string | null)
  */
export async function upload_photo(user_id: string, image: Buffer, file_type: { ext: string; mime: string }): Promise<UserResponse> {
  const rows = await queryWithRetry(() => db<{ avatar: string | null }[]>`SELECT avatar FROM users WHERE id = ${user_id}`);
  if (rows.length === 0) throw new ApiError("User not found. Please reauthenticate to upload your image", 404);

  const old_key: string | null = rows[0]?.avatar ?? null;
  const key = `users/${user_id}/${randomUUID()}.${file_type.ext}`;

  await put_object(key, image, file_type.mime);

  try {
    const updated_rows = await queryWithRetry(() => db<{ id: string }[]>`
      UPDATE users SET avatar = ${key}, updated_at = now()
      WHERE id = ${user_id}
      RETURNING id
    `);
    if (updated_rows.length === 0) throw new ApiError("User not found while updating avatar", 404);
  } catch (error) {
    await delete_object(key).catch((cleanup_error) => {
      console.error("Failed to remove uploaded avatar after database update failed", cleanup_error);
    });
    throw error;
  }

  if (old_key) {
    await delete_object(old_key).catch((error) => {
      console.error("Failed to remove previous avatar", error);
    });
  }

  return find_user(user_id);
}


/**
 * @PUT a new update to the user credentials
 * @param -> user_id(string);
 * @data -> UserResponse
  */
export async function update_credentials(user_id: string, first_name?: string, last_name?: string): Promise<UserResponse> {
  // Return the updated user row as an array and check malformed data
  const rows = await queryWithRetry(() => db<{ id: string }[]>`
      UPDATE users SET 
      first_name = COALESCE(${first_name ?? null}, first_name),
      last_name = COALESCE(${last_name ?? null}, last_name),
      name = COALESCE(${first_name ?? null}, first_name) || ' ' || COALESCE(${last_name ?? null}, last_name),
      updated_at = now()
      WHERE id = ${user_id}
      RETURNING id
    `);
  if (rows.length === 0) throw new ApiError("User not found while updating credentials", 404);

  return find_user(user_id);
};

/**
 * @PUT to update the theme preference 
 * @param -> user_id(string)
 * @data -> theme: THEMES
  */
export async function update_preferred_theme(user_id: string, theme: "system" | "dark" | "light"): Promise<UserResponse['theme']> {
  // find user
  const verify_exist = find_user(user_id);
  if (!verify_exist) throw new ApiError("Could not update theme preference. Please reauthenticate", 403);

  // update theme
  const set_preference = await queryWithRetry(() => db`UPDATE users SET theme = COALESCE(${theme}, theme) WHERE id = ${user_id}`);
  const updated_user = set_preference[0];
  if (!updated_user) throw new ApiError("Could not update theme preference. Please try again", 400);

  return updated_user.theme as UserResponse['theme'];
}