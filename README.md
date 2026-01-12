# Tuition Masters - Frontend

Production-ready React frontend for Tuition Masters Online Tuition Agency Management System.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🌐 URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api (proxied)

## 🎨 Design

- **Minimal & Neutral**: Clean grayscale palette
- **Professional**: Suitable for educational platform
- **Responsive**: Desktop and laptop optimized
- **Accessible**: WCAG AA compliant

## 🔐 User Roles

1. **Admin** - Full system access, manage managers
2. **Manager** - Manage tutors, assignments, parents
3. **Tutor** - View assignments, add comments, mark complete
4. **Parent** - Post assignments, view progress, rate tutors

## 📁 Project Structure

```
src/
├── components/      # Reusable UI components
├── pages/          # Page components (one per route)
├── layouts/        # Layout wrappers for each role
├── services/       # API service layer
├── store/          # Zustand state management
└── lib/            # Utilities and constants
```

## 🛣️ Routes

### Public
- `/login` - Login page
- `/register` - Register page (Parent/Tutor)

### Admin
- `/admin/dashboard` - Dashboard with stats
- `/admin/managers` - Manage managers

### Manager
- `/manager/dashboard` - Dashboard
- `/manager/tutors` - Manage tutors
- `/manager/assignments` - Manage assignments
- `/manager/parents` - Manage parents

### Tutor
- `/tutor/dashboard` - Dashboard
- `/tutor/assignments` - My assignments
- `/tutor/profile` - Profile

### Parent
- `/parent/dashboard` - Dashboard
- `/parent/post-assignment` - Post new assignment
- `/parent/assignments` - My assignments
- `/parent/profile` - Profile

## 🔧 Tech Stack

- **React 18.3** - UI library
- **Vite 5.0** - Build tool
- **Tailwind CSS 3.4** - Styling
- **Shadcn UI** - Component library
- **React Router 6.21** - Routing
- **Axios 1.6** - HTTP client
- **Zustand 4.4** - State management
- **Lucide React** - Icons
- **Sonner** - Toast notifications

## 📝 Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🎯 Features

✅ Authentication (Login/Register)
✅ Role-based routing
✅ Protected routes
✅ JWT token management
✅ Automatic token refresh
✅ Responsive layouts
✅ Loading states
✅ Error handling
✅ Clean minimal UI

## 🚢 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

### Environment Variables (Production)
- `VITE_API_URL` - Your production API URL

## 📚 Documentation

See `walkthrough.md` for detailed implementation documentation.

## 🐛 Known Issues

- Most pages are placeholders (ready for enhancement)
- No real-time notifications yet
- Basic form validation (can add React Hook Form + Zod)

## 🎓 Next Steps

1. Complete dashboard pages with real data
2. Implement assignment management
3. Add user management tables
4. Implement comments & ratings
5. Add file upload functionality
6. Implement notifications

---

**Built with ❤️ for Tuition Masters**
