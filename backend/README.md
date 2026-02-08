# Secure Task APIs

Backend API for secure, user-scoped task management with JWT authentication and PostgreSQL persistence.

## Features

- ✅ RESTful API with 6 CRUD endpoints
- ✅ JWT-based authentication on all routes
- ✅ User data isolation (users can only access their own tasks)
- ✅ PostgreSQL persistence with Neon Serverless
- ✅ Request validation with Pydantic schemas
- ✅ Proper HTTP status codes (200, 201, 204, 400, 401, 403, 404, 422, 500)
- ✅ OpenAPI documentation at `/docs`

## Prerequisites

- Python 3.11+
- Poetry or pip for dependency management
- Neon Serverless PostgreSQL account and database URL
- JWT secret key for token verification

## Setup Instructions

### 1. Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

```bash
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/dbname?sslmode=require
JWT_SECRET_KEY=your-super-secret-jwt-key-here-make-it-long-and-random-256-bits-minimum
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=30
API_BASE_URL=http://localhost:8000
CORS_ORIGINS=http://localhost:3000
```

### 2. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

Or with poetry:

```bash
cd backend
poetry install
```

### 3. Run the Application

```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The API will be available at `http://localhost:8000`

### 4. View API Documentation

Open your browser to:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### Authentication
All endpoints require a valid JWT token in the `Authorization` header:
```
Authorization: Bearer <JWT_TOKEN>
```

### Task Operations

#### Create Task
```bash
POST /api/{user_id}/tasks
Content-Type: application/json

{
  "title": "Sample Task",
  "description": "Optional description",
  "completed": false
}

Response: 201 Created
```

#### List User Tasks
```bash
GET /api/{user_id}/tasks

Response: 200 OK (array of tasks)
```

#### Get Single Task
```bash
GET /api/{user_id}/tasks/{task_id}

Response: 200 OK (single task)
```

#### Update Task
```bash
PUT /api/{user_id}/tasks/{task_id}
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description",
  "completed": true
}

Response: 200 OK (updated task)
```

#### Delete Task
```bash
DELETE /api/{user_id}/tasks/{task_id}

Response: 204 No Content
```

#### Toggle Task Completion
```bash
PATCH /api/{user_id}/tasks/{task_id}/complete

Response: 200 OK (task with toggled completion status)
```

## Example Usage with curl

### Create a Task
```bash
curl -X POST http://localhost:8000/api/123/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"title": "Sample Task", "description": "A sample task description"}'
```

### Get All User Tasks
```bash
curl -X GET http://localhost:8000/api/123/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Update a Task
```bash
curl -X PUT http://localhost:8000/api/123/tasks/456 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Task Title", "completed": true}'
```

### Delete a Task
```bash
curl -X DELETE http://localhost:8000/api/123/tasks/456 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Toggle Task Completion
```bash
curl -X PATCH http://localhost:8000/api/123/tasks/456/complete \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Error Responses

- `400 Bad Request` - Invalid request body (malformed JSON, wrong types)
- `401 Unauthorized` - Missing or invalid JWT token
- `403 Forbidden` - Valid JWT but user_id in URL doesn't match token
- `404 Not Found` - Task doesn't exist or belongs to different user
- `422 Unprocessable Entity` - Validation error (title too long, etc.)
- `500 Internal Server Error` - Server error (check logs)

## Troubleshooting

### 401 Unauthorized
- Verify JWT token is valid and not expired
- Check token is included in Authorization header with "Bearer " prefix

### 403 Forbidden
- Verify user_id in URL matches the user_id in JWT token payload
- User can only access their own tasks

### 404 Not Found
- Verify task ID exists
- Verify task belongs to the authenticated user

### 500 Internal Server Error
- Check application logs for detailed error information
- Verify DATABASE_URL is correctly formatted
- Check network connectivity to Neon PostgreSQL

## Technology Stack

- **Framework**: FastAPI (Python web framework)
- **ORM**: SQLModel (Pydantic + SQLAlchemy)
- **Database**: Neon Serverless PostgreSQL
- **Authentication**: JWT tokens (python-jose)
- **Password Hashing**: bcrypt (passlib)
- **Validation**: Pydantic models
- **Testing**: pytest, pytest-asyncio, httpx

## Security

- JWT secret stored in environment variables only (never hardcoded)
- Passwords hashed with bcrypt before storage
- User data isolation enforced at database and API layers
- SQL injection protection via SQLModel ORM parameterized queries
- CORS configured for specific frontend origins only

## Development

### Project Structure
```
backend/
├── app/
│   ├── main.py              # FastAPI application entry point
│   ├── config.py            # Environment configuration
│   ├── database.py          # Database connection and session management
│   ├── models/
│   │   ├── user.py          # User SQLModel
│   │   └── task.py          # Task SQLModel
│   ├── schemas/
│   │   ├── auth.py          # JWT token schemas
│   │   └── task.py          # Task request/response schemas
│   ├── api/
│   │   ├── dependencies.py  # JWT verification dependencies
│   │   └── routes/
│   │       └── tasks.py     # Task CRUD endpoints
│   └── utils/
│       └── security.py      # JWT and password utilities
├── tests/                   # Test suite (future)
├── requirements.txt         # Python dependencies
├── .env.example             # Example environment variables
└── README.md                # This file
```

## License

This project is part of the Todo Full-Stack Web Application (Phase II - Hackathon).
