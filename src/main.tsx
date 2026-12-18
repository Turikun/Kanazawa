import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Mount the root React application into the page container
createRoot(document.getElementById('root')!).render(<App />);
