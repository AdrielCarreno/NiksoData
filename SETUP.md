# DataNikso Setup Guide

## Prerequisites

Before setting up DataNikso, ensure you have the following installed:

- **Node.js** 18+ and npm
- **Python** 3.9+
- **PostgreSQL** 14+
- **Git**

## Step 1: Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install Python dependencies
cd scrapers
pip install -r requirements.txt
cd ..
```

## Step 2: Database Setup

1. Create PostgreSQL database:
```bash
createdb datanikso
```

2. Run schema:
```bash
psql -d datanikso -f database/schema.sql
```

3. (Optional) Seed test data:
```bash
psql -d datanikso -f database/seeders/seed.sql
```

## Step 3: Environment Configuration

### Backend Environment

Create `backend/.env` from `backend/.env.example`:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your configuration:
- Database credentials
- JWT secret
- Stripe/MercadoPago keys
- AWS S3 credentials (optional)

### Frontend Environment

Create `frontend/.env` (optional):

```env
VITE_API_URL=http://localhost:3001/api
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
```

### Scrapers Environment

Create `scrapers/.env` from `scrapers/.env.example`:

```bash
cd scrapers
cp .env.example .env
```

Edit `scrapers/.env` with:
- API URL and key
- Database credentials (if needed)
- AWS S3 credentials (optional)

## Step 4: Create Required Directories

```bash
# Backend logs
mkdir -p backend/logs

# Scraper results (if using local storage)
mkdir -p scrapers/results
```

## Step 5: Start Services

### Terminal 1: Backend
```bash
cd backend
npm run dev
```

Backend will run on http://localhost:3001

### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

Frontend will run on http://localhost:3000

### Terminal 3: Scrapers API
```bash
cd scrapers
python api_server.py
```

Scrapers API will run on http://localhost:8000

## Step 6: Verify Installation

1. Open http://localhost:3000 in your browser
2. Register a new account
3. Create a test project
4. Start a scraping job (will use simulated data)

## Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running: `pg_isready`
- Check database credentials in `backend/.env`
- Ensure database exists: `psql -l | grep datanikso`

### Port Already in Use

- Change ports in configuration files
- Backend: `backend/.env` → `PORT`
- Frontend: `frontend/vite.config.js` → `server.port`
- Scrapers: `scrapers/.env` → `SCRAPER_PORT`

### Python Import Errors

- Ensure you're in the `scrapers` directory when running
- Install dependencies: `pip install -r requirements.txt`
- Check Python version: `python --version` (should be 3.9+)

### Frontend Build Errors

- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version: `node --version` (should be 18+)

## Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload during development
2. **Database Sync**: Sequelize will auto-sync models in development mode
3. **Simulated Scraping**: Scrapers return simulated data for testing
4. **Logs**: Check `backend/logs/` for backend logs

## Next Steps

- Configure payment providers (Stripe/MercadoPago)
- Set up AWS S3 for result storage
- Configure proxy services (BrightData/ScraperAPI)
- Review and customize scrapers for real data collection

## Production Deployment

For production deployment:
1. Set `NODE_ENV=production` in backend
2. Build frontend: `cd frontend && npm run build`
3. Use process manager (PM2) for Node.js
4. Use Gunicorn/uWSGI for Python scrapers
5. Set up reverse proxy (Nginx)
6. Configure SSL certificates
7. Set up monitoring and logging

