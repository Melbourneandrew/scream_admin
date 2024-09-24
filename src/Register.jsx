import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setAuthToken } from './utils/tokens';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password] = useState('admin');
  const navigate = useNavigate();

  useEffect(() => {
    // Generate a random username starting with 'ADMIN'
    const randomPart = crypto.randomUUID();
    setUsername(`ADMIN${randomPart}`);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8080/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log(data);
        setAuthToken(data.token); // Store the token in localStorage
        navigate('/chat'); // Redirect to chat page after successful registration
      } else {
        alert('Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Error during registration:', error);
      alert('An error occurred. Please try again.');
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <div className="card bg-base-100 w-[500px] shadow-xl">
        <div className="card-body items-center text-center">
          <h2 className="card-title">Register a User</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <input
                type="text"
                className="input input-bordered w-[500px] w-full max-w-xs"
                value={username}
                readOnly
              />
            </div>
            <div className="mb-4">
              <input
                className="input input-bordered w-full max-w-xs"
                value={password}
                readOnly
              />
            </div>
            <div className="card-actions justify-center">
              <button type="submit" className="btn btn-secondary">Register</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

