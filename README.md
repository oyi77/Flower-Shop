# Fairy Garden E-Commerce

Full-stack e-commerce application for a florist shop with frontend and backend deployed on Railway.

## Project Structure

```
.
├── backend/          # Node.js/Express API
├── frontend/         # Static HTML/JS frontend
├── deploy.sh         # Automated deployment script
└── RAILWAY_DEPLOY_STEPS.md  # Manual deployment guide
```

## Quick Start

### Local Development

#### Backend
```bash
cd backend
npm install
npm run dev
```

#### Frontend
Open `frontend/index.html` in a browser or use a local server.

### Railway Deployment

#### Option 1: Automated (Recommended)
```bash
./railway-deploy.sh
```

#### Option 2: Manual
Follow the step-by-step guide in `RAILWAY_DEPLOY_STEPS.md`

## API Documentation

Once deployed, access API docs at:
- Development: `http://localhost:3000/api/docs`
- Production: `https://your-backend-url/api/docs`

## Environment Variables

### Backend
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - MySQL database
- `JWT_SECRET` - JWT token secret
- `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY` - Payment gateway keys
- `FRONTEND_URL` - Frontend URL for CORS
- `API_URL` - Backend public URL

### Frontend
- `REACT_APP_API_URL` - Backend API URL

## Features

- ✅ User authentication (JWT)
- ✅ Product management
- ✅ Shopping cart
- ✅ Order management
- ✅ Payment integration (Midtrans)
- ✅ Admin dashboard
- ✅ API documentation (Swagger/OpenAPI)

## Tech Stack

- **Backend**: Node.js, Express, MySQL, JWT
- **Frontend**: Vanilla JavaScript, HTML, CSS
- **Deployment**: Railway
- **API Docs**: Swagger/OpenAPI 3.0

