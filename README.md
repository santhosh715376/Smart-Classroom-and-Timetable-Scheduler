🚀 Smart Classroom & Timetable Scheduler

An intelligent, AI-powered system to automate academic scheduling, optimize classroom usage, and eliminate timetable conflicts using constraint-based algorithms.

📌 Overview

The Smart Classroom & Timetable Scheduler is designed to solve real-world academic scheduling problems by generating conflict-free timetables while considering:

Teacher availability
Classroom capacity
Subject requirements
Time slot constraints

It combines full-stack development with AI optimization techniques to deliver efficient and scalable scheduling.

✨ Key Features
🔹 Core Features
Automatic timetable generation
Conflict detection (teacher, room, time)
Classroom allocation system
Multi-role access (Admin, Teacher, Student)
🔹 Smart Features
AI-based scheduling using Constraint Satisfaction (OR-Tools)
Teacher availability preferences
Room type handling (lab/theory)
Auto-rescheduling capability
🔹 Dashboard & UI
Interactive timetable view (calendar-style)
Role-based dashboards
Clean and modern UI with responsive design
🛠️ Tech Stack
💻 Frontend
React.js
Tailwind CSS
⚙️ Backend
Node.js
Express.js
🗄️ Database
MySQL
🤖 AI/Optimization
Python
OR-Tools (CP-SAT Solver)
☁️ Deployment (Optional)
AWS EC2
Docker
🧠 System Architecture
Frontend (React)
        ↓
Backend API (Node.js / Express)
        ↓
Database (MySQL)
        ↓
AI Service (Python OR-Tools)
🔐 Role-Based Access Control
Role	Permissions
Admin	Full system control (manage data, generate timetable)
Teacher	View timetable, update availability
Student	View timetable only
🗂️ Project Structure
backend/
  ├── config/
  ├── controllers/
  ├── routes/
  ├── middleware/
  └── server.js

frontend/
  ├── components/
  ├── pages/
  └── App.js

ai-service/
  └── scheduler.py
⚙️ Installation & Setup
1️⃣ Clone the Repository
git clone https://github.com/your-username/smart-scheduler.git
cd smart-scheduler
2️⃣ Backend Setup
cd backend
npm install

Create .env file:

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=smart_scheduler
JWT_SECRET=your_secret_key

Run server:

npm start
3️⃣ Frontend Setup
cd frontend
npm install
npm start
4️⃣ AI Service Setup
cd ai-service
pip install ortools pandas numpy flask
python scheduler.py
📊 How It Works
Admin inputs data (teachers, subjects, classrooms)
System applies constraints and scheduling logic
AI optimizer generates the best timetable
Timetable is stored and displayed to users
📈 Future Enhancements
Drag-and-drop timetable editor
Real-time notifications
Attendance integration
Mobile app support
Predictive scheduling using ML
🏆 Resume Impact

Developed an AI-powered timetable scheduling system using OR-Tools, eliminating scheduling conflicts and optimizing classroom utilization with role-based access control.

🤝 Contributing

Contributions are welcome! Feel free to fork the repo and submit a pull request.
