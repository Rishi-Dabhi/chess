

# 🏆 Multiplayer Chess (React + Vite + FastAPI + WebSockets)

This project is a **real-time multiplayer chess game** built with:

* **Frontend:** [Vite](https://vitejs.dev/) + React + [react-chessboard](https://www.npmjs.com/package/react-chessboard) + [chess.js](https://github.com/jhlywa/chess.js)
* **Backend:** Python [FastAPI](https://fastapi.tiangolo.com/) + WebSockets + [python-chess](https://python-chess.readthedocs.io/)

Two players can join the same "room" and play chess against each other with legal move validation, turn enforcement, and FEN synchronization.

---

## 🚀 Features

* Click-to-move chess interface
* Legal moves highlighted with indicators
* Real-time updates via WebSockets
* Turn-based move enforcement
* Automatic color assignment (first player = White, second player = Black)
* Server validates legality of moves
* Multiple rooms supported

---

## 📂 Project Structure

```
.
├── frontend/   # React + Vite app
│   ├── index.html
│   ├── vite.config.js
│   └── src/App.jsx  # Main chess UI
└── backend/
    └── main.py      # FastAPI WebSocket server
```

---

## ⚙️ Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Rishi-Dabhi/chess.git
cd chess
```

---

### 2. Backend Setup (FastAPI)

#### Install dependencies

```bash
cd backend
pip install fastapi uvicorn python-chess
```

#### Run the server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The WebSocket server will be available at:
`ws://localhost:8000/ws/{room_id}`

Example:

* `ws://localhost:8000/ws/room1`

---

### 3. Frontend Setup (Vite + React)

#### Install dependencies

```bash
cd frontend
npm install
```

#### Start the development server

```bash
npm run dev
```

The app will be available at:
`http://localhost:5173` (Vite default)


---

## 🕹️ Usage

1. Start the FastAPI server (`uvicorn ...`)
2. Start the Vite frontend (`npm run dev`)
3. Open the app in **two different browsers/tabs**
4. Both clients connect to `ws://localhost:8000/ws/room1`

   * First player gets **White**
   * Second player gets **Black**
5. Play a full chess game with real-time synchronization 🎉

---

## 📸 Demo (Example Flow)

1. Player A connects → assigned **White**
2. Player B connects → assigned **Black**
3. Both see the same board state
4. Moves update in real time
