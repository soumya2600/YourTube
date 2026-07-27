import React, { useState, useEffect } from 'react';

interface ChatBoxProps {
  socket: any;
  roomId: string;
}

export default function ChatBox({ socket, roomId }: ChatBoxProps) {
  const [messages, setMessages] = useState<{ sender: string; text: string }[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message: any) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on('receive-message', handleReceiveMessage);

    return () => {
      socket.off('receive-message', handleReceiveMessage);
    };
  }, [socket]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    const msg = { sender: 'Me', text: input };
    setMessages((prev) => [...prev, msg]);
    socket.emit('send-message', roomId, msg);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border-l border-gray-800">
      <div className="p-4 border-b border-gray-800 text-white font-semibold">
        Party Chat
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-2">
        {messages.map((msg, i) => (
          <div key={i} className={`p-2 rounded-lg text-sm max-w-[80%] ${msg.sender === 'Me' ? 'bg-blue-600 text-white self-end' : 'bg-gray-800 text-gray-200 self-start'}`}>
            <span className="font-bold text-xs opacity-75 block mb-1">{msg.sender}</span>
            {msg.text}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="p-3 border-t border-gray-800 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-gray-800 text-white rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors">
          Send
        </button>
      </form>
    </div>
  );
}
