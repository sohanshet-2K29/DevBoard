
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router-dom";
import './index.css'
import axios from 'axios';
import App from './App.jsx'
import { UserContextProvider } from '../components/context/context.jsx';
axios.defaults.withCredentials=true;
createRoot(document.getElementById('root')).render(
<BrowserRouter>
  <UserContextProvider>
    <App />
  </UserContextProvider>
</BrowserRouter>
)
