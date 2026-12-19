# EventSphere

Full-stack MERN Expo & Event Management System.

## Before you run it
- Node.js 18+
- MongoDB local or MongoDB Atlas
- Gmail SMTP App Password if you want password-reset emails

## Setup
1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGO_URI` and a strong random `JWT_SECRET`.
3. Set `EMAIL_USER` and `EMAIL_PASS` if using Gmail password recovery.
4. Copy `frontend/.env.example` to `frontend/.env`.
5. From the project root run `npm run install:all`.
6. Run `npm run dev`.

## Production safety
- Never commit `.env` files.
- Admin and organizer accounts are not available through public signup.
- Public exhibitor listings do not expose personal account email/phone fields.
- Private message rooms are derived from the authenticated JWT.
- Database writes report success only after the server confirms them.
