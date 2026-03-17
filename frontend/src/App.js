import React, { useState, useEffect, useRef} from 'react';
import './App.css';

function App() {

  const [messages, setMessages ] = useState([]);
  const [input, setInput] = useState('');
  const [username, setUsername] = useState('');
  const [isConnected, setIsConnected] =useState(false);
  const ws = useRef(null);

  useEffect(() => {
    if(username){
      ws.current = new WebSocket('ws://localhost:5000');

      ws.current.onopen = () =>{
        console.log('Connected to websocket');
        setIsConnected(true);
      }

      ws.current.onmessage = (event) =>{
        const data = JSON.parse(event.data);
        setMessages(prev => [...prev, data]);
      };
      
      ws.current.onclose = () =>{
        console.log('Disconnected from websocket');
        setIsConnected(false);
      }
      
      return () => {
         if(ws.current){
            ws.current.close();
         }
      };
    }
  },[username])

  const sendMessage = () =>{
    if(input && ws.current && ws.current.readyState === WebSocket.OPEN){
        const message = { username, text: input, timestamp: new Date().toISOString()};
        ws.current.send(JSON.stringify(message));
        setInput('');
    }
  }

  const handleKeyPress = (e) => {
      if(e.key === 'Enter'){
        sendMessage();
      }
  }

  if(!username){
    return (
      <div className="App">
        <h1>WebSocket Messaging App</h1>
        <input 
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && setUsername(e.target.value)}
        />
      </div>
    );
  }

  return (
   <div className="App">
      <h1>WebSocket Messaging App</h1>
      <div className="status">Status: {isConnected ? 'Connected' : 'Disconnected'}</div>
      <div className="messages">
        {messages.map((msg, index) => (
          <div key={index} className="message">
            <strong>{msg.username}:</strong> {msg.text} <small>({new Date(msg.timestamp).toLocaleTimeString()})</small>
          </div>
        ))}
      </div>
      <div className="input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
export default App;
