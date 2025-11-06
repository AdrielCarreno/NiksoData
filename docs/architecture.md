# DataNikso Architecture

## Overview

DataNikso is a SaaS platform for public data scraping built with a microservices-oriented architecture. The system consists of three main components:

1. **Frontend** (React + TailwindCSS)
2. **Backend API** (Node.js + Express)
3. **Scraping Engine** (Python)

## System Architecture

```
┌─────────────────┐
│   React Frontend │
│   (Port 3000)    │
└────────┬─────────┘
         │ HTTP/REST
         │
┌────────▼─────────┐
│  Node.js Backend │
│   (Port 3001)    │
│   Express API    │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐  ┌──▼────────┐
│PostgreSQL│ │Python Scrapers│
│ Database │ │ (Port 8000)   │
└─────────┘ └───────────────┘
```

## Component Details

### Frontend (React)

**Technology Stack:**
- React 18
- Vite (build tool)
- TailwindCSS (styling)
- React Router (routing)
- Axios (HTTP client)
- React Hot Toast (notifications)

**Key Features:**
- Authentication (Login/Register)
- Dashboard with project overview
- Project management (CRUD)
- Real-time scraping status
- Credit management
- Payment integration
- Data export (CSV/JSON)

**Structure:**
```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── contexts/       # React contexts (Auth)
│   ├── services/       # API service layer
│   └── App.jsx         # Main app component
```

### Backend (Node.js)

**Technology Stack:**
- Node.js + Express
- PostgreSQL (via Sequelize ORM)
- JWT (authentication)
- Winston (logging)
- Stripe & MercadoPago (payments)
- AWS SDK (S3 storage)

**Key Features:**
- RESTful API
- JWT-based authentication
- User & project management
- Credit system
- Payment processing
- Scraper coordination
- Data export

**Structure:**
```
backend/
├── src/
│   ├── routes/         # API routes
│   ├── controllers/    # Request handlers
│   ├── models/         # Database models
│   ├── services/       # Business logic
│   ├── middlewares/    # Auth, validation
│   ├── utils/          # Utilities
│   └── config/         # Configuration
```

**API Endpoints:**
- `/api/auth/*` - Authentication
- `/api/user/*` - User management
- `/api/projects/*` - Project CRUD
- `/api/scrape/*` - Scraping operations
- `/api/payments/*` - Payment processing
- `/api/export/*` - Data export

### Scraping Engine (Python)

**Technology Stack:**
- Python 3.9+
- Flask (API server)
- Playwright/Requests/BeautifulSoup (scraping)
- Boto3 (AWS S3)
- PostgreSQL (optional direct access)

**Key Features:**
- Modular scraper architecture
- Multi-source support (Instagram, TikTok, Google Maps, etc.)
- Progress reporting
- Result storage (S3 or local)
- Job management

**Structure:**
```
scrapers/
├── api_server.py           # Flask API server
├── scraper_manager.py      # Job management
├── base_scraper.py         # Base scraper class
├── googlemaps_scraper.py # Google Maps scraper
├── instagram_scraper.py  # Instagram scraper
├── ...                    # Other scrapers
└── utils/
    ├── storage.py        # Storage management
    └── api_client.py     # Backend communication
```

**Scraper API Endpoints:**
- `POST /api/scrape/start` - Start scraping job
- `GET /api/scrape/status/:id` - Get job status
- `GET /api/scrape/results/:id` - Get results
- `POST /api/scrape/cancel/:id` - Cancel job

## Database Schema

### Tables

1. **users** - User accounts
   - id, email, password, firstName, lastName
   - role, credits, oauthProvider

2. **projects** - Scraping projects
   - id, userId, name, source, dataType
   - searchParams, status, resultsCount, resultsUrl

3. **scrape_jobs** - Scraping job execution
   - id, projectId, status, progress
   - startedAt, completedAt, errorMessage

4. **credit_transactions** - Credit history
   - id, userId, type, amount, balance
   - description, paymentId, projectId

5. **payments** - Payment records
   - id, userId, provider, providerPaymentId
   - amount, credits, status

## Data Flow

### Scraping Flow

1. User creates project via Frontend
2. Frontend calls `POST /api/projects`
3. User starts scraping via `POST /api/scrape/start`
4. Backend validates credits and creates scrape job
5. Backend calls Python scraper API `POST /api/scrape/start`
6. Python scraper runs in background thread
7. Scraper reports progress via internal API
8. Scraper saves results to S3/local storage
9. Scraper notifies backend of completion
10. User can export results via `GET /api/export/:id/csv`

### Payment Flow

1. User selects credit package
2. Frontend calls `POST /api/payments/create`
3. Backend creates payment intent (Stripe/MercadoPago)
4. User completes payment
5. Webhook received at `POST /api/payments/webhook/:provider`
6. Backend verifies payment and adds credits
7. Credit transaction recorded

## Security

- JWT tokens for authentication
- Password hashing with bcrypt
- API key authentication for scraper communication
- CORS configuration
- Input validation (express-validator)
- SQL injection protection (Sequelize ORM)

## Deployment

### Development

```bash
# Backend
cd backend && npm install && npm run dev

# Frontend
cd frontend && npm install && npm run dev

# Scrapers
cd scrapers && pip install -r requirements.txt && python api_server.py
```

### Production

- **Frontend**: Vite build → Static hosting (AWS S3 + CloudFront)
- **Backend**: Node.js on AWS EC2 or ECS
- **Database**: AWS RDS (PostgreSQL)
- **Scrapers**: Python on AWS EC2 or ECS
- **Storage**: AWS S3 for results
- **Monitoring**: CloudWatch Logs

## Scalability Considerations

- Horizontal scaling of backend API servers
- Queue system (AWS SQS) for scraping jobs
- Load balancer for API servers
- Database connection pooling
- Caching layer (Redis) for frequently accessed data
- CDN for frontend assets

## Future Enhancements

- Real-time updates via WebSockets
- Advanced proxy rotation
- Scheduled scraping jobs
- Data visualization dashboard
- API rate limiting
- Multi-tenant support
- Advanced analytics

