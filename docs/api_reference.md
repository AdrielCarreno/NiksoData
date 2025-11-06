# DataNikso API Reference

## Base URL

```
http://localhost:3001/api
```

All endpoints require authentication via JWT token in the Authorization header (except auth endpoints):

```
Authorization: Bearer <token>
```

## Authentication Endpoints

### POST /auth/register

Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "credits": 100
  },
  "token": "jwt_token"
}
```

### POST /auth/login

Login user.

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
  "message": "Login successful",
  "user": { ... },
  "token": "jwt_token"
}
```

### GET /auth/me

Get current user information (requires authentication).

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "credits": 100,
    "role": "user"
  }
}
```

## User Endpoints

### GET /user/credits

Get user's credit balance.

**Response:**
```json
{
  "credits": 100
}
```

### GET /user/credits/history

Get credit transaction history.

**Query Parameters:**
- `limit` (optional): Number of transactions to return (default: 50)

**Response:**
```json
{
  "transactions": [
    {
      "id": "uuid",
      "type": "purchase",
      "amount": 100,
      "balance": 200,
      "description": "Credit purchase",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

## Project Endpoints

### GET /projects

Get all projects for the authenticated user.

**Response:**
```json
{
  "projects": [
    {
      "id": "uuid",
      "name": "Restaurant Reviews",
      "source": "googlemaps",
      "dataType": "reviews",
      "status": "completed",
      "resultsCount": 50,
      "creditsUsed": 5,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### GET /projects/:id

Get a specific project.

**Response:**
```json
{
  "project": {
    "id": "uuid",
    "name": "Restaurant Reviews",
    "source": "googlemaps",
    "dataType": "reviews",
    "searchParams": {
      "query": "restaurants",
      "location": "New York",
      "limit": 100
    },
    "status": "completed",
    "resultsCount": 50,
    "resultsUrl": "s3://bucket/results.json",
    "creditsUsed": 5
  }
}
```

### POST /projects

Create a new project.

**Request Body:**
```json
{
  "name": "Restaurant Reviews",
  "source": "googlemaps",
  "dataType": "reviews",
  "searchParams": {
    "query": "restaurants",
    "location": "New York",
    "limit": 100
  }
}
```

**Response:**
```json
{
  "project": {
    "id": "uuid",
    "name": "Restaurant Reviews",
    "source": "googlemaps",
    "dataType": "reviews",
    "status": "pending",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

### DELETE /projects/:id

Delete a project.

**Response:**
```json
{
  "message": "Project deleted successfully"
}
```

## Scraping Endpoints

### POST /scrape/start

Start a scraping job for a project.

**Request Body:**
```json
{
  "projectId": "uuid"
}
```

**Response:**
```json
{
  "message": "Scraping job started",
  "project": { ... },
  "scrapeJob": {
    "id": "uuid",
    "status": "queued",
    "progress": 0
  }
}
```

### GET /scrape/status/:id

Get scraping job status.

**Response:**
```json
{
  "scrapeJob": {
    "id": "uuid",
    "status": "running",
    "progress": 50,
    "startedAt": "2024-01-01T00:00:00Z"
  }
}
```

### POST /scrape/cancel/:id

Cancel a scraping job.

**Response:**
```json
{
  "message": "Scraping job cancelled",
  "scrapeJob": { ... }
}
```

## Payment Endpoints

### GET /payments/packages

Get available credit packages.

**Response:**
```json
{
  "packages": {
    "small": {
      "credits": 100,
      "price": 9.99
    },
    "medium": {
      "credits": 500,
      "price": 39.99
    },
    "large": {
      "credits": 1500,
      "price": 99.99
    },
    "enterprise": {
      "credits": 5000,
      "price": 299.99
    }
  }
}
```

### POST /payments/create

Create a payment intent.

**Request Body:**
```json
{
  "package": "small",
  "provider": "stripe"
}
```

**Response (Stripe):**
```json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentId": "uuid"
}
```

**Response (MercadoPago):**
```json
{
  "preferenceId": "xxx",
  "initPoint": "https://www.mercadopago.com/checkout/v1/redirect?pref_id=xxx",
  "paymentId": "uuid"
}
```

### POST /payments/webhook/stripe

Stripe webhook endpoint (no authentication required).

### POST /payments/webhook/mercadopago

MercadoPago webhook endpoint (no authentication required).

## Export Endpoints

### GET /export/:projectId/csv

Export project results as CSV.

**Response:** CSV file download

### GET /export/:projectId/json

Export project results as JSON.

**Response:** JSON file download

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message"
}
```

Common HTTP status codes:
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

