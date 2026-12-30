import { createRoot } from 'react-dom/client';
import '@fontsource-variable/onest';
import '@fontsource-variable/jetbrains-mono';
import './ui/style.css';
import App from './ui/App.tsx';
createRoot(document.getElementById('root')!).render(<App/>);
