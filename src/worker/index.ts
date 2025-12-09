import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import {
  getOAuthRedirectUrl,
  exchangeCodeForSessionToken,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

// Auth endpoints
app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Activity endpoints
const activitySchema = z.object({
  title: z.string().min(1).max(100),
  category: z.string().min(1).max(50),
  duration: z.number().int().min(1).max(1440),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

app.get("/api/activities/:date", authMiddleware, async (c) => {
  const user = c.get("user");
  const date = c.req.param("date");

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE user_id = ? AND date = ? ORDER BY created_at DESC"
  )
    .bind(user!.id, date)
    .all();

  return c.json(results);
});

app.post(
  "/api/activities",
  authMiddleware,
  zValidator("json", activitySchema),
  async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");

    // Check total duration for the day doesn't exceed 1440
    const { total } = await c.env.DB.prepare(
      "SELECT COALESCE(SUM(duration), 0) as total FROM activities WHERE user_id = ? AND date = ?"
    )
      .bind(user!.id, body.date)
      .first<{ total: number }>();

    if ((total || 0) + body.duration > 1440) {
      return c.json(
        {
          error: "Total duration for the day cannot exceed 1440 minutes",
          remainingMinutes: 1440 - (total || 0),
        },
        400
      );
    }

    const result = await c.env.DB.prepare(
      "INSERT INTO activities (user_id, date, title, category, duration) VALUES (?, ?, ?, ?, ?) RETURNING *"
    )
      .bind(user!.id, body.date, body.title, body.category, body.duration)
      .first();

    return c.json(result, 201);
  }
);

app.put(
  "/api/activities/:id",
  authMiddleware,
  zValidator("json", activitySchema),
  async (c) => {
    const user = c.get("user");
    const id = c.req.param("id");
    const body = c.req.valid("json");

    // Get the current activity
    const currentActivity = await c.env.DB.prepare(
      "SELECT * FROM activities WHERE id = ? AND user_id = ?"
    )
      .bind(id, user!.id)
      .first<{ duration: number; date: string }>();

    if (!currentActivity) {
      return c.json({ error: "Activity not found" }, 404);
    }

    // Check total duration for the day doesn't exceed 1440
    const { total } = await c.env.DB.prepare(
      "SELECT COALESCE(SUM(duration), 0) as total FROM activities WHERE user_id = ? AND date = ? AND id != ?"
    )
      .bind(user!.id, body.date, id)
      .first<{ total: number }>();

    if ((total || 0) + body.duration > 1440) {
      return c.json(
        {
          error: "Total duration for the day cannot exceed 1440 minutes",
          remainingMinutes: 1440 - (total || 0),
        },
        400
      );
    }

    const result = await c.env.DB.prepare(
      "UPDATE activities SET title = ?, category = ?, duration = ?, date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ? RETURNING *"
    )
      .bind(body.title, body.category, body.duration, body.date, id, user!.id)
      .first();

    return c.json(result);
  }
);

app.delete("/api/activities/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const id = c.req.param("id");

  await c.env.DB.prepare("DELETE FROM activities WHERE id = ? AND user_id = ?")
    .bind(id, user!.id)
    .run();

  return c.json({ success: true });
});

app.get("/api/analytics/:date", authMiddleware, async (c) => {
  const user = c.get("user");
  const date = c.req.param("date");

  const activities = await c.env.DB.prepare(
    "SELECT * FROM activities WHERE user_id = ? AND date = ?"
  )
    .bind(user!.id, date)
    .all();

  const totalMinutes = activities.results.reduce(
    (sum: number, activity: any) => sum + activity.duration,
    0
  );

  const categoryBreakdown = activities.results.reduce(
    (acc: Record<string, number>, activity: any) => {
      acc[activity.category] = (acc[activity.category] || 0) + activity.duration;
      return acc;
    },
    {}
  );

  return c.json({
    date,
    totalMinutes,
    activityCount: activities.results.length,
    categoryBreakdown,
    activities: activities.results,
  });
});

export default app;
