# TimeFlow - AI-Powered Daily Time Tracking & Analytics

A fully responsive web application for tracking daily activities and visualizing productivity patterns through beautiful analytics dashboards.

## 🚀 Live Demo

**[View Live Application](#)** *(Deployment link will be available after publishing)*

## 📹 Video Walkthrough

[Video Demo Placeholder](#)

## 📝 Description

TimeFlow is a comprehensive time tracking application that helps users monitor their daily activities with precision. Built with modern web technologies, it provides an intuitive interface for logging activities, enforces a 1440-minute daily limit (24 hours), and offers detailed analytics with interactive visualizations.

### Key Features

✨ **Smart Activity Logging**
- Add, edit, and delete daily activities with title, category, and duration
- Real-time validation ensuring total daily time never exceeds 1440 minutes
- Date-based activity organization for historical tracking

📊 **Advanced Analytics Dashboard**
- Interactive pie charts showing time distribution across categories
- Bar charts displaying category-wise time breakdowns
- Detailed statistical tables with percentages
- Beautiful "no data" states with illustrations and clear calls-to-action

🔐 **Secure Authentication**
- Google OAuth integration via Mocha Users Service
- Protected routes for logged-in users only
- Seamless authentication flow with callback handling

🎨 **Modern UI/UX**
- Fully responsive design (mobile, tablet, desktop)
- Smooth animations and transitions
- Clean, polished interface with gradient accents
- Professional color scheme and typography

## 🛠️ Tech Stack

**Frontend:**
- React 19
- TypeScript
- React Router for navigation
- Recharts for data visualization
- date-fns for date manipulation
- Tailwind CSS for styling
- Lucide React for icons

**Backend:**
- Cloudflare Workers (Hono framework)
- Cloudflare D1 (SQLite) database
- Zod for validation
- Mocha Users Service for authentication

**Development:**
- Vite for build tooling
- ESLint for code quality
- TypeScript for type safety

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn package manager

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd timeflow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Database Setup

The application uses Cloudflare D1 (SQLite) with automatic migrations. The database schema includes:

- **activities table**: Stores user activities with fields for title, category, duration, date, and user association
- Indexes optimized for quick queries by user_id and date

### Environment Configuration

The application uses Mocha's authentication service with environment variables automatically configured:
- `MOCHA_USERS_SERVICE_API_URL` - Mocha Users Service endpoint
- `MOCHA_USERS_SERVICE_API_KEY` - Authentication API key

## 🎯 Features in Detail

### Activity Management
- **Add Activities**: Create new time entries with title, category, and duration
- **Edit Activities**: Modify existing entries while respecting the 1440-minute limit
- **Delete Activities**: Remove activities with confirmation prompts
- **Real-time Updates**: Instant feedback on remaining available minutes
- **Date Selection**: Track activities for any date, past or future

### Analytics Dashboard
- **Total Time Tracking**: View cumulative minutes and hours for selected dates
- **Activity Count**: Monitor number of tasks completed
- **Category Metrics**: See how many different activity types you track
- **Visual Charts**: 
  - Pie chart for percentage distribution
  - Bar chart for category comparison
  - Color-coded segments for easy identification
- **Detailed Breakdown**: Sortable table with minutes, hours, and percentages

### User Experience
- **Responsive Design**: Optimized for all screen sizes
- **Loading States**: Elegant spinners during data fetches
- **Error Handling**: Clear error messages for validation failures
- **Empty States**: Beautiful illustrations when no data exists
- **Smooth Transitions**: Polished animations throughout the app

## 📸 Screenshots

*Screenshots will be added here showcasing:*
- Landing page
- Login flow
- Activity tracking dashboard
- Analytics with charts
- Mobile responsive views

## 🔮 Future Improvements

**Enhanced Analytics**
- Weekly and monthly aggregate views
- Trend analysis across multiple days
- Goal setting and progress tracking
- Productivity insights and recommendations

**Advanced Features**
- Activity templates for common tasks
- Bulk import/export of data
- Collaborative time tracking for teams
- Integration with calendar apps
- Custom categories and color themes

**Performance & UX**
- Offline support with service workers
- Progressive Web App (PWA) capabilities
- Dark mode support
- Keyboard shortcuts for power users
- Advanced filtering and search

**AI Enhancements**
- Smart category suggestions based on history
- Automatic activity categorization
- Productivity pattern detection
- Personalized time management tips

## 📄 License

This project was built with Mocha.

## 👨‍💻 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run check` - Type check and build verification

### Project Structure

```
src/
├── react-app/          # Frontend React application
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components (Landing, Dashboard, Analytics)
│   ├── App.tsx         # Main app component with routing
│   └── main.tsx        # React entry point
├── worker/             # Cloudflare Worker (Hono backend)
│   └── index.ts        # API routes and authentication
└── shared/             # Shared types between frontend and backend
```

## 🤝 Contributing

While this is a personal project, suggestions and feedback are welcome! Feel free to open issues or reach out with ideas.

---

**Built with ❤️ using Mocha**
