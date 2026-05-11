import { Hono } from "hono";
import { cors } from "hono/cors";

type Env = { DB: D1Database; ASSETS: Fetcher };

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

app.get("/api/todos", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM todos ORDER BY created_at DESC"
  ).all();
  return c.json(results);
});

app.post("/api/todos", async (c) => {
  const { text } = await c.req.json<{ text: string }>();
  const todo = await c.env.DB.prepare(
    "INSERT INTO todos (text) VALUES (?) RETURNING *"
  )
    .bind(text)
    .first();
  return c.json(todo, 201);
});

app.put("/api/todos/:id", async (c) => {
  const id = c.req.param("id");
  const { done } = await c.req.json<{ done: boolean }>();
  const todo = await c.env.DB.prepare(
    "UPDATE todos SET done = ? WHERE id = ? RETURNING *"
  )
    .bind(done ? 1 : 0, id)
    .first();
  return c.json(todo);
});

app.delete("/api/todos/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM todos WHERE id = ?").bind(id).run();
  return c.body(null, 204);
});

export default app;
