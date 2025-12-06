📚 Library Management System

A complete library automation application built using React (Frontend) and Node.js + Express + SQLite/MySQL (Backend).
This system includes Book Management, Membership Management, Transactions, Fine Calculation, Reports, and User Management for Admin & User roles.

🚀 Features
🔐 Authentication

Admin & User login

Role-based access

Secure API communication

🛠️ Maintenance Module (Admin Only)

Add / Update Books

Add / Update Members

User Management (Create / Update Users)

🔄 Transaction Module

Issue Books (Auto-calculates 15-day return limit)

Return Books (Auto fine calculation: ₹10/day late)

Book Search with filters

📊 Reports Module

Available Books

Issued Books

Overdue Books

Active Members

Complete Transactions History

Collected Fines (Admin only)

Pending Fines (Admin only)

📈 Dashboard

Total Books

Available / Issued Books

Active Members

Total Transactions

🛠️ Tech Stack
Frontend

React.js

TailwindCSS

Lucide Icons

Vite

Backend

Node.js

Express.js

SQLite / MySQL (Choose based on your setup)

📁 Project Structure
library-management-system/
│── backend/
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   ├── database/
│   └── package.json
│
│── frontend/
│   ├── src/
│   ├── App.jsx
│   ├── components/
│   └── package.json
│
└── README.md

⚙️ Installation & Setup
🔧 Backend Setup
cd backend
npm install

Start Backend
npm start


Backend runs on:

http://localhost:5000

🎨 Frontend Setup
cd frontend
npm install
npm run dev


Frontend runs on:

http://localhost:5173

🔑 Default Login Credentials
Role	Username	Password
Admin	admin	admin123
User	user	user123

(Modify these as per your backend seed data)

📌 Flowchart Button

The "View Flowchart" button in the app opens a static project flow diagram.

You must create:

public/flowchart.html


Example:

<h1>Library Management System Flow Diagram</h1>
<img src="flowchart.png" />


Then place your architecture PNG image in:

public/flowchart.png

🧪 API Base URL

All frontend API calls point to:

http://localhost:5000/api


To change it, edit:

const API_URL = "http://localhost:5000/api";

🐞 Debugging

If frontend shows a white blank screen, ensure:

✔ Backend is running
✔ CORS enabled
✔ API URL correct
✔ No React console errors

✔️ Future Enhancements

JWT Token Authentication

Role-based routing

Cloud deployment (Render + Vercel)

Dark mode

Email reminders for overdue books

🤝 Contributing

Pull requests are welcome!
Please open an issue to discuss changes before submitting a PR.

📄 License

This project is open-source and available under the MIT License.