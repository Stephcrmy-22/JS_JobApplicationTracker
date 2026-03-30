# Job Application Tracker

A full-stack web application to track and analyze your job applications with ease. Monitor submission progress, track employer responses, and visualize your application statistics.

## 🎯 Features

- **User Authentication**: Secure login and registration system
- **Job Application Management**: Add, edit, and delete job applications
- **Progress Tracking**: Track application status through various stages (Waiting → Response → Interview → Rejected)
- **Analytics Dashboard**: View statistics about your job applications
  - Total applications count
  - Pending applications
  - Applications in progress
  - Interview opportunities
  - Rejection count
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Local Data Storage**: SQLite database for secure data storage

## 📋 Tech Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Backend**: Node.js with Express.js
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation

1. **Navigate to the project directory**:

   ```bash
   cd job-tracker
   ```

2. **Install backend dependencies**:

   ```bash
   cd server
   npm install
   ```

3. **Start the server**:

   ```bash
   npm start
   ```

   The server will run on `http://localhost:3000`

4. **Open in browser**:
   - Open your browser and navigate to `http://localhost:3000`

## 📝 How to Use

### 1. Authentication

- **First Time Users**: Click "Register" to create a new account
- **Returning Users**: Use your credentials to login

### 2. Adding Applications

1. Click the "+ Add Application" button
2. Fill in the required fields:
   - **Submission ID**: Unique identifier (e.g., APP-001)
   - **Job Title**: Position title (e.g., Software Engineer)
   - **Company Name**: Name of the company
   - **Submission Date**: Date you applied
   - **Progress Status**: Current stage of the application
   - **Job Posting URL**: (Optional) Link to the job posting
   - **Notes**: (Optional) Any relevant details
3. Click "Save Application"

### 3. Tracking Applications

- View all applications in card format
- Each card displays:
  - Job title and company
  - Application status (color-coded)
  - Submission date
  - Any notes added
- Edit applications by clicking the "Edit" button
- Delete applications by clicking the "Delete" button

### 4. Analytics Dashboard

- Click the "Analytics" tab to view insights
- See metrics for:
  - **Total Applications**: Overall count of applications
  - **Pending (Waiting)**: Applications awaiting employer response
  - **Processing**: Employer has responded
  - **Interviews**: Applications moving to interview stage
  - **Rejected**: Rejected applications
- Visual breakdown showing status distribution

## 📊 Application Status Types

| Status                   | Description                                |
| ------------------------ | ------------------------------------------ |
| **Waiting for Employer** | Application submitted, awaiting response   |
| **Employer Responded**   | Employer has contacted you                 |
| **For Interview**        | Scheduled for interview or interview stage |
| **Rejected**             | Application was rejected                   |

## 🔐 Security Notes

- **JWT Authentication**: Sessions are secured with JWT tokens
- **Password Protection**: Passwords are hashed using bcryptjs
- **Token Expiration**: Tokens expire after 7 days
- **CORS Enabled**: API is protected with CORS for cross-origin requests

⚠️ **Important for Production**:

- Change the `JWT_SECRET` in `server/server.js` to a strong, random string
- Use environment variables for sensitive configuration
- Enable HTTPS for production deployment

## 📁 Project Structure

```
job-tracker/
├── server/
│   ├── server.js           # Main Express server
│   ├── package.json        # Server dependencies
│   ├── jobs.db            # SQLite database (auto-created)
│   └── .gitignore
├── client/
│   ├── index.html         # Login page
│   ├── dashboard.html     # Main application dashboard
│   ├── css/
│   │   └── styles.css     # All styling
│   └── js/
│       ├── api.js         # API client functions
│       └── main.js        # UI and logic
└── README.md
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Applications

- `GET /api/applications` - Get all applications
- `GET /api/applications/:id` - Get single application
- `POST /api/applications` - Create new application
- `PUT /api/applications/:id` - Update application
- `DELETE /api/applications/:id` - Delete application

### Analytics

- `GET /api/analytics` - Get analytics data

## 🐛 Troubleshooting

### Port 3000 Already in Use

If port 3000 is already in use, modify the `PORT` variable in `server/server.js`

### Database Issues

- The database is created automatically on first run
- To reset the database, delete `server/jobs.db` and restart the server

### CORS Issues

Make sure the backend server is running on `http://localhost:3000` before accessing the frontend

## 📈 Future Enhancements

- Export application data (CSV/PDF)
- Email notifications for follow-ups
- Interview scheduling and reminders
- Company database with pre-filled information
- Resume upload tracking
- Interview preparation notes
- Salary/offer tracking
- Advanced filtering and search

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Support

For issues or questions, please check the code comments or create an issue in the repository.

---

**Happy Job Hunting!** 🎉
