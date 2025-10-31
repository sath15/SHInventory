import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2.39.0";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Create Supabase admin client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Health check endpoint
app.get("/make-server-a5b4b2a1/health", (c) => {
  return c.json({ status: "ok" });
});

// Sign up endpoint
app.post("/make-server-a5b4b2a1/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: "Email, password, and name are required" }, 400);
    }

    // Create user with admin client
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      user: {
        id: data.user?.id,
        email: data.user?.email,
        name: data.user?.user_metadata?.name
      }
    });
  } catch (error) {
    console.log(`Signup exception: ${error}`);
    return c.json({ error: "Failed to create user" }, 500);
  }
});

// Get all items for a user
app.get("/make-server-a5b4b2a1/items", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      console.log(`Auth error in get items: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Get items from KV store by user ID prefix
    const items = await kv.getByPrefix(`item:${user.id}:`);
    
    return c.json({ items: items || [] });
  } catch (error) {
    console.log(`Get items error: ${error}`);
    return c.json({ error: "Failed to fetch items" }, 500);
  }
});

// Create or update an item
app.post("/make-server-a5b4b2a1/items", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      console.log(`Auth error in create item: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    const item = await c.req.json();
    
    if (!item.id) {
      return c.json({ error: "Item ID is required" }, 400);
    }

    // Store item in KV store
    const key = `item:${user.id}:${item.id}`;
    const itemWithMetadata = {
      ...item,
      user_id: user.id,
      updated_at: new Date().toISOString()
    };
    
    await kv.set(key, itemWithMetadata);
    
    return c.json({ item: itemWithMetadata });
  } catch (error) {
    console.log(`Create/update item error: ${error}`);
    return c.json({ error: "Failed to save item" }, 500);
  }
});

// Delete an item
app.delete("/make-server-a5b4b2a1/items/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      console.log(`Auth error in delete item: ${authError?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    const itemId = c.req.param('id');
    const key = `item:${user.id}:${itemId}`;
    
    await kv.del(key);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete item error: ${error}`);
    return c.json({ error: "Failed to delete item" }, 500);
  }
});

Deno.serve(app.fetch);