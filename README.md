# PulseSocial — Mini Social Post Application (3W Full Stack Assignment)

A full-stack Mini Social Post Application inspired by the **Social Page** of the TaskPlanet mobile app, built with **React (Vite)**, **Node.js / Express**, **MongoDB Atlas (Mongoose)**, and **Cloudinary**.

---

## Features

- **Authentication**: Secure signup, login, logout, persistent sessions with JWT, bcrypt password hashing, and protected routes.
- **Create Posts**: Publish **text-only**, **image-only**, or **text + image** posts with live image previews, format/size validation (JPG/PNG/WebP/GIF up to 5 MB), and Cloudinary uploads.
- **Social Feed**: Public newest-first feed displaying all users' posts with avatars, timestamps, like/comment counts, liked-by usernames, loading skeletons, empty/error states, refresh, and **Load More** pagination.
- **Like & Unlike**: Optimistic UI updates with automatic rollback on API failure, duplicate-like prevention, and persistent MongoDB storage.
- **Comments**: Embedded comments inside the `posts` collection with commenter username, avatar, timestamp, empty-comment validation, and instant UI updates.
- **User Profile**: View profile details, post/like/comment statistics, edit username/bio/avatar, and view/delete your own posts.
- **Responsive Design**: Custom CSS3 + Material UI Icons (no Tailwind CSS), optimized for mobile (375px bottom navigation), tablet (768px), laptop (1024px), and desktop (1440px).

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, React Router DOM 7, Axios, CSS3, Material UI Icons |
| Backend | Node.js, Express.js 4, JWT (`jsonwebtoken`), `bcryptjs`, Multer, CORS, dotenv |
| Database | MongoDB Atlas + Mongoose ODM (**exactly 2 collections**: `users` and `posts`) |
| Media Storage | Cloudinary |

---

## Database Design (Exactly 2 Collections)

1. **`users`**
   - `username` (String, unique)
   - `email` (String, unique)
   - `password` (String, bcrypt-hashed, excluded from queries/responses)
   - `profileImage` (String, optional)
   - `bio` (String, optional)
   - `createdAt`, `updatedAt`

2. **`posts`**
   - `user` (ObjectId ref → `User`)
   - `content` (String, optional)
   - `imageUrl` (String, optional)
   - `imagePublicId` (String, optional)
   - `likes` (Array of `{ user, username, createdAt }`)
   - `comments` (Embedded array of `{ user, username, profileImage, text, createdAt }`)
   - `createdAt`, `updatedAt`
   - Validation ensures **at least one** of `content` or `imageUrl` is provided.

---

## Project Structure

```text
mini-social-app/
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Sidebar, RightPanel, BottomNav, PostCard, CreatePost, etc.
│   │   ├── context/        # AuthContext, ToastContext
│   │   ├── hooks/          # usePosts
│   │   ├── pages/          # FeedPage, CreatePostPage, ProfilePage, LoginPage, SignupPage, NotFoundPage
│   │   ├── services/       # api.js, authService.js, postService.js
│   │   ├── styles/         # Pure CSS3 stylesheets (no Tailwind)
│   │   ├── utils/          # formatDate.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── backend/
│   ├── config/             # db.js, cloudinary.js
│   ├── controllers/        # authController.js, postController.js
│   ├── middleware/         # authMiddleware.js, uploadMiddleware.js, errorMiddleware.js
│   ├── models/             # User.js, Post.js
│   ├── routes/             # authRoutes.js, postRoutes.js
│   ├── utils/              # generateToken.js, verifyApi.js
│   ├── server.js
│   ├── render.yaml
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Local Setup & Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd mini-social-app
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `backend/.env` with your MongoDB Atlas URI, JWT secret, and Cloudinary credentials:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mini_social_app?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Update `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## API Endpoint Documentation

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server, database, and Cloudinary status |

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get current user profile & activity stats |
| `PUT` | `/api/auth/profile` | Bearer JWT | Update username, bio, or avatar image |

### Posts, Likes & Comments
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/posts?page=1&limit=10` | Public / Optional JWT | Paginated social feed (newest first) |
| `GET` | `/api/posts/:id` | Public / Optional JWT | Get a single post by ID |
| `POST` | `/api/posts` | Bearer JWT | Create text, image, or combined post (`multipart/form-data`) |
| `DELETE` | `/api/posts/:id` | Bearer JWT (Owner) | Delete a post and its Cloudinary image |
| `POST` | `/api/posts/:id/like` | Bearer JWT | Like a post (prevents duplicates) |
| `POST` | `/api/posts/:id/unlike` | Bearer JWT | Remove the authenticated user's like |
| `GET` | `/api/posts/:id/comments` | Public | Get all comments on a post |
| `POST` | `/api/posts/:id/comments` | Bearer JWT | Add a comment to a post |

### Automated API Check
With the backend running and MongoDB connected:
```bash
cd backend
npm run test:api
```

---

## Deployment

### Backend (Render)
1. Push the repository to GitHub.
2. Create a new **Web Service** on Render pointing to `backend/`.
3. Build command: `npm install`, Start command: `npm start`.
4. Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
5. Health check path: `/api/health`.

### Frontend (Vercel)
1. Import the repository on Vercel and set **Root Directory** to `frontend`.
2. Add environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
3. `vercel.json` is preconfigured for React Router SPA rewrites.

---

## Screenshots
_Add desktop and mobile screenshots here after deployment._

## Deployment Links
- **Frontend (Vercel)**: `https://social-mini-app-mu.vercel.app/
- **Backend (Render)**: `https://social-mini-app-m093.onrender.com
- **GitHub Repository**: https://rashigarg04/social-mini-app
