---
name: backend-skill
description: Build backend systems by generating API routes, handling requests and responses, and connecting to databases.
---

# Backend Skill

## Instructions

1. **Route generation**
   - Define RESTful API routes
   - Organize routes by feature or resource
   - Use proper HTTP methods (GET, POST, PUT, DELETE)

2. **Request & response handling**
   - Validate incoming request data
   - Handle errors and edge cases gracefully
   - Return consistent and structured JSON responses

3. **Database connectivity**
   - Connect backend services to the database
   - Perform CRUD operations securely
   - Manage database queries efficiently

## Best Practices
- Follow REST API design standards
- Keep controllers thin and services modular
- Use middleware for validation and logging
- Handle errors with proper status codes
- Write scalable and maintainable code

## Example Structure
```ts
// user.routes.ts
import express from "express";
import { getUsers, createUser } from "./user.controller";

const router = express.Router();

router.get("/users", getUsers);
router.post("/users", createUser);

export default router;
