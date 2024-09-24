import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import UserChatHistory from './UserHistory.jsx'
import UserProfile from './UserProfile.jsx'
import Login from './Login.jsx'
import Register from './Register.jsx'
import Chat from './Chat.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/user/history" element={<UserChatHistory />} />
        <Route path="/user/profile" element={<UserProfile />} />
        <Route path="/register" element={<Register />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
