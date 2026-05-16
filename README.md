# Tasktab | Team Task Manager

Tasktab is a premium, state-of-the-art SaaS task management platform designed for modern teams. It combines high-performance task tracking with a stunning, glassmorphic UI and intuitive interactions.

![Tasktab Preview](https://via.placeholder.com/800x400?text=Tasktab+Dashboard+Preview)

## 🚀 Features

### 📋 Advanced Kanban Board
- **Drag & Drop**: Seamlessly move tasks between "Todo", "In Progress", and "Completed" using `@dnd-kit`.
- **Task Detail Sidebar**: Slide-over details for quick editing and status updates without leaving the board.
- **Smart Member Assignment**: Real-time searchable user selection for assigning tasks.

### 🌓 Premium Dark Mode
- **Dynamic Toggle**: Instantly switch between light and deep-space dark themes.
- **Persistence**: Your theme preference is saved and remembered across sessions.
- **Modern Aesthetics**: Glassmorphism, vibrant gradients, and smooth Framer Motion animations.

### 👤 Role-Based Access Control
- **Admin**: Create projects, add members, and manage the full workspace.
- **Member**: View assigned projects and manage individual tasks.

### 📊 Insightful Dashboard
- **Activity Tracking**: Real-time stats for total, pending, completed, and overdue tasks.
- **Recent Activity Feed**: Stay updated on the latest changes across your projects.

### 📅 Smart Date Formatting
- **Relative Dates**: Tasks show "due in 2 days" or "overdue" for better urgency awareness.

---

## 🛠 Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS v4
- Framer Motion (Animations)
- Lucide React (Icons)
- axios & sonner (Toasts)

**Backend:**
- Node.js & Express
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs (Encryption)

---

## ⚙️ Installation

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account or local MongoDB instance

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd Etharaproject
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` folder:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_key
   ```
4. Start the backend:
   ```bash
   node server.js
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 📖 Usage
1. **Signup/Login**: Create an account (Admins can create projects).
2. **Projects**: Navigate to the Projects tab to create your first workspace.
3. **Board**: Click on a project to view the Kanban board.
4. **Tasks**: Drag tasks to update status or click them to view detailed info in the sidebar.
5. **Theme**: Use the toggle in the top-right corner to switch between Light and Dark modes.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
