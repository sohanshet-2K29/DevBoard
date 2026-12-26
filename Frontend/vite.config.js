import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
const API_URL = import.meta.env.VITE_API_URL
export default defineConfig({
  server: {
    proxy:{'/api' : {target :API_URL},}
    
  },
 
  plugins: [react(), tailwindcss()],
})
