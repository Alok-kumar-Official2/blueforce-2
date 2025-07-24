# API Documentation

This document describes the API endpoints used by the Blueforce mobile application.

## Base URL

- Development: `https://devapi.blueforce.app`
- Production: `https://api.blueforce.app`

## Authentication

The API uses Bearer token authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Endpoints

### Authentication

#### POST /auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "role": "jobseeker"
  }
}
```

#### POST /auth/jobseeker/register
Register a new jobseeker account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "phone": "+1234567890",
  "password": "password123",
  "role": "jobseeker"
}
```

#### POST /auth/logout
Logout the current user.

**Headers:** Authorization required

### Jobs

#### GET /jobs
Get a list of jobs with optional filtering.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `location` (string): Filter by location
- `employment_type` (string): Filter by employment type
- `company` (string): Filter by company name

**Response:**
```json
{
  "jobs": [
    {
      "id": 1,
      "title": "Software Engineer",
      "organisation": {
        "name": "Tech Corp"
      },
      "location": {
        "city": "San Francisco",
        "region": "CA"
      },
      "employment_type": {
        "label": "Full-time"
      },
      "salary": 120000,
      "description": "Job description...",
      "requirements": "Job requirements...",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

#### GET /jobs/search
Search for jobs.

**Query Parameters:**
- `q` (string): Search query
- `location` (string): Location filter
- `employment_type` (string): Employment type filter
- `page` (number): Page number
- `limit` (number): Items per page

#### GET /jobs/:id
Get job details by ID.

**Response:**
```json
{
  "id": 1,
  "title": "Software Engineer",
  "organisation": {
    "name": "Tech Corp",
    "description": "Company description..."
  },
  "location": {
    "city": "San Francisco",
    "region": "CA"
  },
  "employment_type": {
    "label": "Full-time"
  },
  "salary": 120000,
  "description": "Detailed job description...",
  "requirements": "Detailed requirements...",
  "benefits": "Job benefits...",
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### POST /jobs/:id/apply
Apply for a job.

**Headers:** Authorization required

**Request Body:**
```json
{
  "cover_letter": "Optional cover letter text"
}
```

### User Profile

#### GET /user/profile
Get current user profile.

**Headers:** Authorization required

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "user@example.com",
  "phone": "+1234567890",
  "role": "jobseeker",
  "profile": {
    "bio": "User bio...",
    "skills": ["JavaScript", "React Native"],
    "experience": "5 years",
    "education": "Bachelor's Degree"
  },
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### PUT /user/profile
Update user profile.

**Headers:** Authorization required

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "profile": {
    "bio": "Updated bio...",
    "skills": ["JavaScript", "React Native", "Node.js"],
    "experience": "6 years",
    "education": "Master's Degree"
  }
}
```

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "Additional error details"
  }
}
```

### Common Error Codes

- `VALIDATION_ERROR` (400): Invalid request data
- `UNAUTHORIZED` (401): Invalid or missing authentication
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `CONFLICT` (409): Resource already exists
- `INTERNAL_ERROR` (500): Server error

## Rate Limiting

The API implements rate limiting:
- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated users

Rate limit headers are included in responses:
- `X-RateLimit-Limit`: Request limit
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Reset time (Unix timestamp)
