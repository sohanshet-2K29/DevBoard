
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router-dom";
import './index.css'
import api from './api.js';
import App from './App.jsx'
import { UserContextProvider } from '../components/context/context.jsx';
api.defaults.withCredentials=true;
createRoot(document.getElementById('root')).render(
<BrowserRouter>
  <UserContextProvider>
    <App />
  </UserContextProvider>
</BrowserRouter>
)
