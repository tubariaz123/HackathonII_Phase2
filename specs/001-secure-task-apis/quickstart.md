# Quickstart Guide: Secure Task APIs

## Setup Instructions

### Prerequisites
- Python 3.11+
- Poetry or pip for dependency management
- Neon Serverless PostgreSQL account and database URL
- JWT secret key for token verification

### Environment Variables
Create a `.env` file with the following variables:
```bash
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/dbname?sslmode=require
JWT_SECRET_KEY=your-super-secret-jwt-key-here-make-it-long-and-random
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=30
API_BASE_URL=http://localhost:8000
CORS_ORIGINS=http://localhost:3000
```

### Installation Steps
1. Clone the repository
2. Navigate to the backend directory
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
   or with poetry:
   ```bash
   poetry install
   ```

4. Set up the database tables:
   ```bash
   # Run the application which will initialize the tables
   uvicorn main:app --reload
   ```

### Running the Service
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The API will be available at `http://localhost:8000`

## API Usage Examples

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
  -d '{"title": "Updated Task Title", "description": "Updated description", "completed": false}'
```

### Delete a Task
```bash
curl -X DELETE http://localhost:8000/api/123/tasks/456 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Toggle Task Completion
```bash
curl -X PATCH http://localhost:8000/api/123/tasks/456/complete \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

## Troubleshooting

### Common Issues
- **401 Unauthorized**: Invalid or expired JWT token - check token validity
- **403 Forbidden**: Attempting to access another user's resources - verify user ID in URL matches JWT token
- **404 Not Found**: Resource doesn't exist - verify IDs are correct
- **500 Internal Server Error**: Check application logs for detailed error information

### Database Connection Issues
- Verify DATABASE_URL is correctly formatted
- Check network connectivity to Neon PostgreSQL
- Confirm database credentials and permissions