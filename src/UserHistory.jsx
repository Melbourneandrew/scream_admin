import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getAuthToken } from './utils/tokens';

export default function UserChatHistory() {
  const [chatHistory, setChatHistory] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const userId = queryParams.get('user_id');

    if (!userId) {
      navigate('/');
      return;
    }

    const authToken = getAuthToken();
    fetch(`http://localhost:8080/admin/chat_history?user_id=${userId}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
    })
      .then(response => {
        if (response.status === 401) {
          navigate('/login');
          return null;
        }
        return response.json();
      })
      .then(data => {
        if (data) {
          console.log(data);
          setChatHistory(data);
        }
      })
      .catch(error => console.error('Error fetching chat history:', error));
  }, [location.search, navigate]);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">User Chat History</h1>
      {chatHistory ? (
        <div className="space-y-4">
          {chatHistory.map((message) => (
            <div key={message.ID} className="card bg-base-100 w-full shadow-xl">
              <div className="card-body">
                <p className={`text-${message.IsUserMessage ? 'blue' : 'green'}-600 font-semibold`}>
                  {message.IsUserMessage ? 'User' : 'Assistant'}
                </p>
                <p className="whitespace-pre-wrap">{message.Message}</p>
                <p className="text-sm text-gray-500">
                  {new Date(message.CreatedAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>Loading chat history...</p>
      )}
    </div>
  );
}

