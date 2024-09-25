import { useState } from 'react';

export default function Chat() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);
  const [systemMessage, setSystemMessage] = useState('You are a conversational agent that speaks to the user in a casual manner. Be concise yet engaging with your replies. Be playful at times when appropriate.');
  const [userMessage, setUserMessage] = useState("Let's talk about something interesting");
  const [response, setResponse] = useState('');
  const [messages, setMessages] = useState([]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8080/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      
      if (!response.ok) {
        throw new Error('Login failed');
      }
      
      const data = await response.json();
      console.log(data);
      setToken(data.token);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResponse('Loading...');

    const updatedMessages = [...messages, { role: 'user', parts: [{ text: userMessage }] }];
    setMessages(updatedMessages);

    const chatRequest = {
      system_instruction: {
        parts: {
          text: systemMessage,
        },
      },
      contents: [
        ...updatedMessages,
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 200,
        topP: 0.9,
        topK: 50,
      },
    };

    try {
      const response = await fetch('http://localhost:8080/chat_completion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(chatRequest),
      });

      if (!response.ok) {
        const errorResponse = await response.json();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorResponse.error}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let result = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        result += decoder.decode(value, { stream: true });
        setResponse(result);
      }

      setMessages([...updatedMessages, { role: 'model', parts: [{ text: result }] }]);
      setUserMessage('');
    } catch (error) {
      setResponse(`Error: ${error.message}`);
    }
  };

  const handleUpdateProfile = async () => {
    setResponse('Loading...');
    try {
      const response = await fetch('http://localhost:8080/generate_questions', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${data}`);
      }

      const data = await response.text();
      setResponse(data);
    } catch (error) {
      setResponse(`Error: ${error.message}`);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="login-section bg-white p-6 rounded-lg shadow-md max-w-3xl mx-auto mb-8">
        <h1 className="text-2xl font-bold mb-4">Login</h1>
        <form onSubmit={handleLogin} className="flex items-center space-x-4">
          <input
            type="text"
            placeholder="Username"
            className="input input-bordered flex-grow"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="input input-bordered flex-grow"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">Login</button>
        </form>
      </div>
      
      {/* Updated chat interface */}
      <div className="chat-section bg-white p-6 rounded-lg shadow-md max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Chat</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="systemMessage" className="block mb-2 font-semibold">System Message:</label>
            <textarea
              id="systemMessage"
              className="textarea textarea-bordered w-full"
              placeholder="Enter system message"
              style={{ resize: 'none' }}
              value={systemMessage}
              onChange={(e) => setSystemMessage(e.target.value)}
            ></textarea>
          </div>
          <div>
            <label htmlFor="userMessage" className="block mb-2 font-semibold">User Message:</label>
            <textarea
              id="userMessage"
              className="textarea textarea-bordered w-full"
              placeholder="Enter your message"
              style={{ resize: 'none' }}
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
            ></textarea>
          </div>
          <div className="flex justify-end space-x-4">
          <button type="button" onClick={handleUpdateProfile} className="btn btn-secondary">
              Update Profile and Generate Questions
            </button>
            <button type="submit" className="btn btn-secondary">Submit</button>
          </div>
        </form>
        <div className="mt-4">
          <h3 className="text-xl font-semibold mb-2">Response:</h3>
          <div className="bg-gray-100 p-4 rounded-lg" dangerouslySetInnerHTML={{ __html: response }}></div>
        </div>
        
        {/* New message history section */}
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">Message History:</h3>
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div key={index} className={`p-4 rounded-lg ${message.role === 'user' ? 'bg-blue-100' : 'bg-green-100'}`}>
                <p className="font-semibold mb-2">{message.role === 'user' ? 'User' : 'AI'}:</p>
                <p>{message.parts[0].text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}