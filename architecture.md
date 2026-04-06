# Smart Classroom and Timetable Scheduler Architecture

## 1. Overall System Architecture
The system is built on a distributed microservices-oriented model to ensure scalability and separation of concerns.

```mermaid
graph TD
    A[React Client] -->|REST API - JSON| B(Node.js / Express Backend)
    B <-->|Sequelize ORM| C[(MySQL Database)]
    B -->|HTTP POST Request| D(Python FastAPI Service)
    D -->|OR-Tools Optimizer| D
    D -->|Optimized Timetable JSON| B
```

### Components:
- **Frontend (React + Tailwind CSS):** A Single Page Application (SPA) serving Admin, Teacher, and Student interfaces. Handles UI state, data visualization (interactive grids for timetables), and form submissions.
- **Main Backend (Node.js + Express):** The core API gateway and business logic handler. Manages authentication, CRUD operations for entities (Teachers, Classrooms, Subjects, Enrollments), and orchestrates scheduling requests.
- **Database (MySQL):** The relational persistence layer. Ideal for this domain due to strict relationships between entities (e.g., a Timetable block links a Teacher, Room, Subject, and Time Slot).
- **AI/Algorithm Microservice (Python + OR-Tools):** A dedicated, stateless service wrapped in FastAPI or Flask. It receives scheduling constraints from the Node.js backend. It formulates and solves the Constraint Satisfaction Problem (CSP) using Google OR-Tools and returns the scheduled blocks.

---

## 2. Data Flow Between Components

1. **Data Entry:** The Admin enters data (Teachers, Subjects, Rooms, constraints) via the React frontend.
2. **Persistence:** The Node.js backend receives this via REST POST requests and stores it in the MySQL database.
3. **Trigger Scheduling:** The Admin clicks "Generate Timetable".
4. **Data Aggregation:** The Node.js backend fetches all relevant constraints and entities from MySQL, formatting them into a large JSON payload.
5. **Delegation:** The Node.js server sends this via an internal HTTP POST request to the Python microservice.
6. **Processing (AI):** The Python service parses the JSON, constructs the mathematical constraint model (e.g., teachers can't be in two places at once, rooms can't exceed capacity) using OR-Tools, and runs the solver.
7. **Resolution:** 
   - *If Optimal/Feasible:* Python returns a mapped JSON array of the scheduled time slots.
   - *If Infeasible:* Python returns an error indicating which constraints conflict.
8. **Finalizing:** Node.js receives the payload, saves the generated timetable out to MySQL, and responds to the frontend request with the finalized schedule.
9. **Presentation:** React renders the timeline or calendar views for the users.

---

## 3. API Communication (Node.js <-> Python)

Instead of running Python as a child process (which blocks the Node event loop and scales poorly), the architecture uses standard REST communication between the backend and the AI service. 

### Node.js (Sender - Main API)
```javascript
// Example using axios in Express controller
const generateTimetable = async (req, res) => {
    // 1. Fetch data from MySQL
    const constraints = await fetchConstraintsFromDB();
    
    // 2. Send to Python Service
    try {
        const pythonResponse = await axios.post('http://python-ai-service:8000/solve', {
            teachers: constraints.teachers,
            rooms: constraints.rooms,
            classes: constraints.classes
        });
        
        // 3. Save resulting timetable
        await saveTimetableToDB(pythonResponse.data);
        res.status(200).json({ success: true, data: pythonResponse.data });
    } catch (error) {
        res.status(500).json({ error: "Scheduler failed to find a feasible solution" });
    }
};
```

### Python (Receiver - AI Microservice)
```python
# Example using FastAPI
from fastapi import FastAPI
from pydantic import BaseModel
from ortools.sat.python import cp_model

app = FastAPI()

class ScheduleRequest(BaseModel):
    teachers: list
    rooms: list
    classes: list

@app.post("/solve")
def solve_schedule(req: ScheduleRequest):
    model = cp_model.CpModel()
    
    # ... Create variables and constraints using req.teachers, req.rooms, etc.
    # constraint example: one teacher per class slot
    
    solver = cp_model.CpSolver()
    status = solver.Solve(model)
    
    if status == cp_model.OPTIMAL or status == cp_model.FEASIBLE:
        # Extract results to JSON
        return {"status": "success", "schedule": [...]} # Detailed slot array
    else:
        return {"status": "infeasible", "message": "Constraints too tight"}
```

*Architectural Evolution Note:* If your datasets are huge and OR-Tools requires minutes to solve, this synchronous request will timeout. You would then upgrade this to an **asynchronous queue**, using Redis + BullMQ (Node) / Celery (Python) where Python receives a job and later triggers a webhook on Node.js when finished.

---

## 4. Folder Structure for Scalability

To support scalability and collaboration, a mono-repo approach with distinct folders (or entirely separate repositories) is ideal.

```text
smart-scheduler/
│
├── frontend/                  # React + Tailwind SPA
│   ├── public/
│   ├── src/
│   │   ├── assets/            # Images, global styles
│   │   ├── components/        # Reusable UI (Buttons, Modals, Forms)
│   │   ├── features/          # Feature-based design (TimetableGrid, UserAuth)
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # Axial/API configs, utilities
│   │   ├── store/             # Global state (Zustand / Redux)
│   │   └── App.jsx
│   ├── package.json
│   └── tailwind.config.js
│
├── backend-node/              # Primary Express API
│   ├── src/
│   │   ├── config/            # DB settings, Env variables
│   │   ├── controllers/       # Route logic handlers
│   │   ├── middlewares/       # Auth (JWT), Request Validation
│   │   ├── models/            # Sequelize / Prisma Models for MySQL
│   │   ├── routes/            # Express Route definitions
│   │   ├── services/          # Pure business logic & Python networking
│   │   └── server.js
│   └── package.json
│
├── ai-service-python/         # OR-Tools Microservice
│   ├── app/
│   │   ├── main.py            # FastAPI entry point
│   │   ├── schemas.py         # Pydantic schemas (Input/Output validation)
│   │   ├── solver/
│   │   │   ├── constraints.py # Specific mathematical OR-Tools limiters
│   │   │   └── engine.py      # Core CSP solver setup and variable loops
│   │   └── utils/             # Data structure mapping helpers
│   └── requirements.txt
│
└── docker-compose.yml         # Container orchestration for seamless local dev
```

### Key Highlights for the Setup
1. **Frontend Feature Slicing:** By putting related state and components in `/features`, the React app remains navigable as it grows.
2. **Stateless AI:** The Python service does no database checking. It accepts pure data in memory, crunches numbers, and outputs pure data. This makes it incredibly easy to write unit tests for the algorithm without needing a test DB.
3. **Docker Ready:** The structure expects Docker. You spin up the UI, Node Backend, Python Backend, and MySQL instance using `docker-compose up`, ensuring identical environments for all developers.
