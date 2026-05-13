// server.js
const WebSocket = require("ws");

const PORT = process.env.PORT || 10000;
const wss = new WebSocket.Server({ port: PORT });

console.log("Signaling server running on port", PORT);

let waitingPlayer = null;

wss.on("connection", ws => {
    console.log("Player connected");

    // Matchmaking
    if (waitingPlayer === null) {
        waitingPlayer = ws;
        ws.send(JSON.stringify({ type: "waiting" }));
    } else {
        const partner = waitingPlayer;
        waitingPlayer = null;

        ws.partner = partner;
        partner.partner = ws;

        ws.send(JSON.stringify({ type: "match" }));
        partner.send(JSON.stringify({ type: "match" }));
    }

    // Forward messages between partners
    ws.on("message", msg => {
        const data = JSON.parse(msg);
        if (ws.partner) {
            ws.partner.send(JSON.stringify(data));
        }
    });

    // Handle disconnects
    ws.on("close", () => {
        if (ws.partner) {
            ws.partner.send(JSON.stringify({ type: "partner_disconnected" }));
            ws.partner.partner = null;
        }
        if (waitingPlayer === ws) waitingPlayer = null;
    });
});
