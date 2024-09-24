import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getAuthToken } from './utils/tokens';

export default function UserProfile() {
  const [userProfile, setUserProfile] = useState(null);
  const [generatedQuestions, setGeneratedQuestions] = useState(null);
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
    fetch(`http://localhost:8080/admin/user_profile?user_id=${userId}`, {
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
          setUserProfile(data);
        }
      })
      .catch(error => console.error('Error fetching user profile:', error));
  }, [location.search, navigate]);

  const handleGenerateQuestions = () => {
    const authToken = getAuthToken();
    fetch('http://localhost:8080/generate_questions', {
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
          setGeneratedQuestions(data);
        }
      })
      .catch(error => console.error('Error generating questions:', error));
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center mb-4">
        <h1 className="text-2xl font-bold">User Profile</h1>
        <button 
          className="btn btn-secondary ml-4"
          onClick={handleGenerateQuestions}
        >
          Update Profile and Generate Questions
        </button>
      </div>
      {userProfile ? (
        <div className="card bg-base-100 w-full shadow-xl mb-4">
          <div className="card-body">
            <h2 className="card-title">{userProfile.name}</h2>
            <p><strong>User ID:</strong> {userProfile.user_id}</p>
            <p><strong>Interests:</strong> {userProfile.interests}</p>
            <p><strong>Goals:</strong> {userProfile.goals}</p>
            <p><strong>Events:</strong> {userProfile.events}</p>
            <p><strong>Last Updated:</strong> {new Date(userProfile.last_update).toLocaleString()}</p>
          </div>
        </div>
      ) : (
        <p>Loading user profile...</p>
      )}
      {generatedQuestions && (
        <div className="card bg-base-100 w-full shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Generated Questions</h2>
            <pre>{JSON.stringify(generatedQuestions, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}