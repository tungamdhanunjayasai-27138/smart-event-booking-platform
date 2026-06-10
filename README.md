# Smart Event Booking Platform

A premium full-stack event booking and management platform that enables users to discover, book, and manage events seamlessly. The platform features secure authentication, real-time notifications, QR-based ticketing, PDF ticket generation, advanced event management, and a modern animated user experience.

Built with React, Node.js, Express.js, MySQL, Socket.io, Docker, Framer Motion, and Tailwind CSS.

---

## Features

### User Features

* Secure JWT Authentication
* User Registration and Login
* Browse Upcoming Events
* Search, Filter, and Sort Events
* Event Details Page
* Real-Time Booking Updates
* QR Code-Based E-Tickets
* Downloadable PDF Tickets
* OTP Verification
* User Booking Dashboard
* Booking History Management
* Responsive Mobile-Friendly Interface

### Admin Features

* Admin Authentication
* Event Creation and Management
* Update and Delete Events
* Booking Management
* User Management
* Event Capacity Control
* Dashboard Analytics
* Real-Time Notifications

### UI/UX Features

* Premium Dark Theme
* Animated Hero Section
* Glassmorphism Design Elements
* Smooth Page Transitions
* Scroll-Based Reveal Animations
* Featured Events Carousel
* Interactive Event Cards
* Animated Statistics Counters
* Responsive Mobile-First Design
* Modern Admin Dashboard
* Professional Loading States and Skeleton Screens

### System Features

* RESTful API Architecture
* MVC Backend Structure
* MySQL Database Integration
* Docker Deployment Support
* Email Notifications
* Real-Time Communication with Socket.io
* Seat Availability Tracking
* Overbooking Prevention
* Secure Environment Configuration

---

## Tech Stack

### Frontend

* React.js
* Vite
* React Router DOM
* Axios
* Tailwind CSS
* Framer Motion
* Swiper.js
* React CountUp
* React Icons

### Backend

* Node.js
* Express.js
* JWT Authentication
* Socket.io
* Nodemailer
* Express Validator

### Database

* MySQL 8

### Testing

* Jest

### DevOps

* Docker
* Docker Compose

---

## Project Architecture

```text
Smart-Event-Booking-Platform/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validations/
│   ├── utils/
│   └── tests/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── animations/
│   │   ├── routes/
│   │   └── utils/
│   │
│   └── public/
│
├── database/
├── docs/
├── Dockerfile
├── docker-compose.yml
├── .env.deploy.example
└── README.md
```

---

## Screenshots

### Home Page

Premium animated landing page with featured events and smooth interactions.

### Event Details Page

Comprehensive event information, booking panel, and organizer details.

### Booking Flow

Simple and intuitive ticket booking experience.

### Admin Dashboard

Modern dashboard for event and booking management.

> Add screenshots inside `docs/screenshots/` and update image links below.

```md
![Home Page](docs/screenshots/homepage.png)
![Event Details](docs/screenshots/event-details.png)
![Booking Page](docs/screenshots/booking.png)
![Admin Dashboard](docs/screenshots/dashboard.png)
```

---

## Installation Guide

### Prerequisites

* Node.js 18+
* MySQL 8+
* npm

---

## Clone Repository

```bash
git clone <repository-url>
cd Smart-Event-Booking-Platform
```

---

## Database Setup

Create database and import schema:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

---

## Backend Setup

```bash
cd backend

npm install

cp .env.example .env
```

Configure environment variables:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=eventbooking
DB_USER=root
DB_PASSWORD=your_password

JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173
```

Run backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

---

## Frontend Setup

```bash
cd frontend

npm install

cp .env.example .env
```

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Run frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Docker Deployment

### Configure Environment Variables

```bash
cp .env.deploy.example .env
```

Set:

```env
MYSQL_ROOT_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost
APP_PORT=80
```

---

### Build and Run

```bash
docker compose --env-file .env up -d --build
```

---

### Verify Deployment

```bash
docker compose ps
```

Health Check:

```bash
curl http://localhost/api/health
```

---

### Stop Services

```bash
docker compose down
```

---

## API Highlights

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
GET /api/auth/profile
```

### Events

```http
GET /api/events
GET /api/events/:id
POST /api/events
PUT /api/events/:id
DELETE /api/events/:id
```

### Bookings

```http
POST /api/bookings
GET /api/bookings/my-bookings
```

---

## Security Features

* JWT Authentication
* Password Hashing
* Protected Routes
* Input Validation
* SQL Injection Protection
* Role-Based Authorization
* Environment Variable Management
* Secure API Communication

---

## Testing

Run backend tests:

```bash
cd backend

npm test
```

---

## Future Enhancements

* Payment Gateway Integration
* AI-Powered Event Recommendations
* Mobile Application
* Multi-Organizer Support
* Event Reviews and Ratings
* Event Analytics Dashboard
* Social Media Login
* Push Notifications

---

## Documentation

* API Documentation → `docs/API.md`
* Deployment Guide → `docs/DEPLOYMENT.md`
* UI Preview → `docs/UI_PREVIEW.md`

---

## Resume Highlights

* Built a full-stack event booking platform using React, Node.js, Express.js, and MySQL.
* Implemented JWT authentication, QR ticket generation, PDF ticket downloads, OTP verification, and real-time notifications.
* Designed a modern animated user experience using Framer Motion, Tailwind CSS, and Swiper.js.
* Developed scalable REST APIs, secure booking workflows, and Docker-based deployment infrastructure.

---

## License

This project is developed for educational, learning, and portfolio purposes.

---

## Author

**Dhanunjay Sai**

Full Stack Developer | Java Developer | Software Engineering Enthusiast
