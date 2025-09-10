import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from chess import Board, Move

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Each room will store {"players": [], "colors": {}, "board": Board()}
rooms = {}


@app.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    await websocket.accept()

    if room_id not in rooms:
        rooms[room_id] = {"players": [], "colors": {}, "board": Board()}

    room = rooms[room_id]

    # Too many players?
    if len(room["players"]) >= 2:
        await websocket.send_text(json.dumps({"type": "error", "message": "Room full"}))
        await websocket.close()
        return

    # Assign color
    color = "white" if len(room["players"]) == 0 else "black"
    room["players"].append(websocket)
    room["colors"][websocket] = color

    # Send assigned color + initial position
    await websocket.send_text(json.dumps({
        "type": "color",
        "color": color,
        "fen": room["board"].fen()
    }))

    try:
        while True:
            data = await websocket.receive_text()
            try:
                move_data = json.loads(data)
                from_sq = move_data.get("from")
                to_sq = move_data.get("to")
                promotion = move_data.get("promotion", "q")

                if not from_sq or not to_sq:
                    continue

                board = room["board"]
                turn = "white" if board.turn else "black"

                if room["colors"][websocket] != turn:
                    await websocket.send_text(json.dumps({
                        "type": "error",
                        "message": "Not your turn!"
                    }))
                    continue

                # Build the move properly
                move = Move.from_uci(from_sq + to_sq)
                if move not in board.legal_moves:
                    move = Move.from_uci(from_sq + to_sq + promotion)

                if move not in board.legal_moves:
                    await websocket.send_text(json.dumps({
                        "type": "error",
                        "message": "Illegal move"
                    }))
                    continue

                # Apply the move
                board.push(move)

                # Broadcast move + updated FEN
                payload = json.dumps({
                    "type": "move",
                    "from": from_sq,
                    "to": to_sq,
                    "promotion": promotion,
                    "fen": board.fen()
                })
                for conn in room["players"]:
                    await conn.send_text(payload)

            except Exception as e:
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": f"Invalid message: {str(e)}"
                }))

    except WebSocketDisconnect:
        print("Player disconnected")
        if websocket in room["players"]:
            room["players"].remove(websocket)
        if websocket in room["colors"]:
            del room["colors"][websocket]
        if not room["players"]:
            del rooms[room_id]
