# MyCMS – Content Management System

MyCMS is a WordPress-inspired Content Management System built using React.js, Node.js, Express.js, and MySQL. It provides an admin dashboard to manage website content, users, media, categories, forms, and website settings.

## Features

### Admin Authentication
- Admin login and logout.
- Session-based authentication.
- Protected dashboard and management routes.
- Current logged-in user information.

### Dashboard
- Centralized admin dashboard.
- Live statistics for pages, posts, categories, and users.
- Quick access to management sections.

### Pages Management
- Create, edit, and delete pages.
- Manage page titles, content, and publishing status.
- Search, filter, sort, and paginate pages.
- Bulk delete functionality.
- Display published pages on the public website.

### Posts Management
- Create, edit, and delete posts.
- Manage post content and publishing status.
- Assign categories to posts.
- Add featured images from the Media Library.
- Search, filter, sort, and paginate posts.
- Bulk delete functionality.
- Display published posts on the public website.

### Categories Management
- Create, edit, and delete categories.
- Assign categories to posts.
- Organize website content.

### Media Library
- Upload and manage media files.
- View uploaded images.
- Delete media files.
- Select featured images for posts.

### Users Management
- View registered admin users.
- Add, edit, and delete users.

### Form Builder
- Create, edit, and delete custom forms.
- Support Text, Email, Phone, Textarea, Dropdown, Checkbox, and Radio fields.
- Configure required fields and field options.
- Generate unique form shortcodes.
- Embed dynamic forms into page content.
- Store form submissions in MySQL.

### Website Settings
- Manage website name and tagline.
- Configure website URL and admin email.
- Customize footer copyright text.
- Display configured website information on public pages.

### Public Website
- Display published pages and posts.
- Dynamic page and post URLs.
- Display website information from settings.
- Render embedded forms using shortcodes.
- Responsive public form layouts.

## Form Shortcode

Embed forms directly into page content using their generated shortcode:

```text
[form id="1"]
```

## Technology Stack

**Frontend**
- React.js
- Vite
- React Router
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- REST APIs
- Express Session
- Multer
- Bcrypt

**Database**
- MySQL
- mysql2

**Development Tools**
- Visual Studio Code
- XAMPP
- Git
- GitHub

## Project Structure

```text
mycms/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd mycms
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=mycms
```

Create a MySQL database named `mycms` and execute the required table creation queries.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Database Modules

The MyCMS database includes tables for:

- Users
- Pages
- Posts
- Categories
- Post Categories
- Media
- Settings
- Forms
- Form Fields
- Form Submissions
- Tasks

## Project Status

Core CMS modules have been developed and tested, including authentication, dashboard statistics, content management, media management, user management, website settings, and dynamic form functionality.

## Future Improvements

- Form submission management in the admin dashboard.
- Enhanced content editor.
- Improved security and spam protection.
- Additional customization options.

---

**MyCMS – A Custom Content Management System built with React, Node.js, Express, and MySQL.**
