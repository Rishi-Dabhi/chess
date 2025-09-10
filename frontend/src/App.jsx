import React, { useRef, useState, useEffect } from "react";
import { Chessboard } from "react-chessboard";
import { Chess } from "chess.js";

export default function App() {
  const chessGameRef = useRef(new Chess());
  const chessGame = chessGameRef.current;

  const [chessPosition, setChessPosition] = useState(chessGame.fen());
  const [moveFrom, setMoveFrom] = useState("");
  const [optionSquares, setOptionSquares] = useState({});
  const [playerColor, setPlayerColor] = useState(null);
  const [socket, setSocket] = useState(null);

  // Connect to WebSocket
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws/room1");

    ws.onopen = () => console.log("WebSocket connected");

    ws.onmessage = (event) => {
  try {
    const msg = JSON.parse(event.data);

    if (msg.type === "color") {
      setPlayerColor(msg.color);
      chessGame.load(msg.fen);
      setChessPosition(msg.fen);
      console.log("Assigned color:", msg.color);
      return;
    }

    if (msg.type === "move") {
      chessGame.load(msg.fen);
      setChessPosition(msg.fen);
    }

    if (msg.type === "error") {
      console.warn("Server error:", msg.message);
    }
  } catch (err) {
    console.error("WS parse error", err);
  }
};


    ws.onclose = () => console.log("WebSocket closed");
    ws.onerror = (e) => console.error("WebSocket error", e);

    setSocket(ws);
    return () => ws.close();
  }, []);

  function sendMove(moveObj) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(moveObj));
    }
  }

  function getMoveOptions(square) {
    const moves = chessGame.moves({ square, verbose: true });
    if (moves.length === 0) {
      setOptionSquares({});
      return false;
    }

    const newSquares = {};
    for (const move of moves) {
      newSquares[move.to] = {
        background:
          chessGame.get(move.to) && chessGame.get(move.to)?.color !== chessGame.get(square)?.color
            ? "radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)"
            : "radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)",
        borderRadius: "50%",
      };
    }

    newSquares[square] = { background: "rgba(255, 255, 0, 0.4)" };
    setOptionSquares(newSquares);
    return true;
  }

  function onSquareClick({ square, piece }) {
    if (!playerColor) return;

    const turn = chessGame.turn() === "w" ? "white" : "black";

    // First click: select piece
    if (!moveFrom && piece) {
      // 🔹 Enforce turn + ownership
      if (turn !== playerColor) {
        console.log("Not your turn");
        return;
      }
      if ((piece.color === "w" && playerColor !== "white") || (piece.color === "b" && playerColor !== "black")) {
        console.log("You can only move your own pieces");
        return;
      }

      const hasMoveOptions = getMoveOptions(square);
      if (hasMoveOptions) setMoveFrom(square);
      return;
    }

    // Second click: attempt move
    const moves = chessGame.moves({ square: moveFrom, verbose: true });
    const foundMove = moves.find((m) => m.from === moveFrom && m.to === square);

    if (!foundMove) {
      const hasMoveOptions = getMoveOptions(square);
      setMoveFrom(hasMoveOptions ? square : "");
      return;
    }

    try {
      const move = chessGame.move({ from: moveFrom, to: square, promotion: "q" });
      setChessPosition(chessGame.fen());
      sendMove({ from: move.from, to: move.to, promotion: move.promotion });
    } catch {
      const hasMoveOptions = getMoveOptions(square);
      if (hasMoveOptions) setMoveFrom(square);
      return;
    }

    setMoveFrom("");
    setOptionSquares({});
  }

  const chessboardOptions = {
    allowDragging: false,
    onSquareClick,
    position: chessPosition,
    squareStyles: optionSquares,
    id: "click-to-move-board",
    boardOrientation: playerColor === "black" ? "black" : "white",
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Multiplayer Chess ({playerColor || "connecting..."})</h2>
      <Chessboard options={chessboardOptions} />
    </div>
  );
}
