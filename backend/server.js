const express = require('express');
const webSocket = require('ws');
const http = require('http');
const cors = require('cors');

const app = express();
//adding protocol to server
const server = http.createServer(app);
//adding websocket to the server
const wss = new webSocket.Server({server});

app.use(cors());
app.use(express.json());

//WebSocket connection handling
wss.on('connection', (ws) => {
    console.log('New Client connected');

    ws.on('message',(message) => {
        const data = JSON.parse(message.toString());
        console.log('Received Message',data);

        //BroadCast to all clients
        wss.clients.forEach((client)=>{
            if(client.readyState === webSocket.OPEN){
                client.send(JSON.stringify(data));
            }
        });
    });

    ws.on('close', ()=>{
        // When a client disconnects, we can log and/or clean up any resources
        // that were associated with this connection.
        // The WebSocket server maintains `wss.clients`, so closing a connection
        // automatically removes it from that set.
        console.log('Client disconnected');
        console.log(`Active clients: ${wss.clients.size}`);
    });
});

//Basic API endpoints
app.get('/api/status', (req,res)=>{
    res.json({status:'Server is running', clients: wss.clients.size});
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
})