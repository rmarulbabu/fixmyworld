# FixMyWorld — Civic Complaint Platform

FixMyWorld is a full-stack civic complaint platform that helps citizens report local problems — such as road damage, garbage, drainage, and electricity issues — and routes each complaint to the responsible authority.

## Features

- User registration and login with JWT-based authentication
- Create complaints with category, location, description, image, and map coordinates
- AI-assisted complaint generation
- Authority routing for categories such as roads, electricity, and water
- Complaint listing, status tracking, notifications, and statistics
- Reverse geocoding to turn coordinates into readable addresses
- Interactive maps in the frontend using Leaflet

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, React Router, Tailwind CSS, Radix UI, Framer Motion, Leaflet |
| Backend | Python, FastAPI, Uvicorn, Motor (async MongoDB driver) |
| Database | MongoDB |
| Auth | JWT, bcrypt |

## Project Structure

```text
fixmyworld/
├── frontend/   # React application
├── backend/    # FastAPI application
└── tests/      # Test suites
```

## Getting Started

### Backend

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in `backend/` with your own values:

```env
MONGO_URL=your-mongodb-connection-string
DB_NAME=fixmyworld
JWT_SECRET=your-secret-key
```

Then start the API:

```bash
uvicorn server:app --reload --port 8000
```

### Frontend

```bash
cd frontend
yarn install
yarn start
```

## Author

**Arul Babu** — Computer Science Engineering student and aspiring full-stack developer, Coimbatore, Tamil Nadu, India.

- GitHub: [github.com/rmarulbabu](https://github.com/rmarulbabu)
- Portfolio: [codebyarul.onrender.com](https://codebyarul.onrender.com/)
