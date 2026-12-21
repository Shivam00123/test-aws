import pool from "../config/postgres.js";

export const findGoogleUser = async (googleId) => {
  const result = await pool.query(
    `
    SELECT users.id,
       users.name,
       users.email,
       users.picture,
       users.email_verified
    FROM users
    JOIN oauth_accounts
      ON users.id = oauth_accounts.user_id
    WHERE oauth_accounts.provider = $1
      AND oauth_accounts.provider_user_id = $2
    `,
    ["google", googleId],
  );

  return result.rows[0] || null;
};

export const createGoogleUser = async (googleUser) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check whether the email is already registered
    const existingUser = await client.query(
      `SELECT id FROM users WHERE email = $1`,
      [googleUser.email],
    );

    if (existingUser.rows.length > 0) {
      throw new Error("ACCOUNT_LINK_REQUIRED");
    }

    // Create user
    const userResult = await client.query(
      `
      INSERT INTO users (
        name,
        email,
        picture,
        email_verified
      )
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, picture, email_verified
      `,
      [
        googleUser.name,
        googleUser.email,
        googleUser.picture,
        googleUser.emailVerified,
      ],
    );

    const user = userResult.rows[0];

    // Create linked Google account
    await client.query(
      `
      INSERT INTO oauth_accounts (
        user_id,
        provider,
        provider_user_id
      )
      VALUES ($1, $2, $3)
      `,
      [user.id, "google", googleUser.googleId],
    );

    await client.query("COMMIT");

    return user;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const findOrCreateGoogleUser = async (googleUser) => {
  if (!googleUser.email || !googleUser.emailVerified) {
    throw new Error("GOOGLE_EMAIL_NOT_VERIFIED");
  }

  const existingUser = await findGoogleUser(googleUser.googleId);

  if (existingUser) {
    return existingUser;
  }

  try {
    return await createGoogleUser(googleUser);
  } catch (error) {
    // Handle concurrent registration requests
    if (error.code === "23505" || error.message === "ACCOUNT_LINK_REQUIRED") {
      const user = await findGoogleUser(googleUser.googleId);

      if (user) return user;
    }

    throw error;
  }
};
