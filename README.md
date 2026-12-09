# Celjohn Student Management System

Student Management System built with HTML, CSS, JavaScript, Vite, and Supabase for IT 3119.

## Database

The student records table is `public.celjohn`. Courses are stored in `public.courses`, departments in `public.department`, and administrator access is controlled through `public.admin_users` and Row Level Security.

## Development

1. Install dependencies: `npm install`
2. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.
3. Start the development server: `npm run dev`
4. Build for deployment: `npm run build`
