import React from 'react';
import { createRoot } from 'react-dom/client';
import BirthdayTree from './BirthdayTree.jsx';
import './App.css';

function App() {
  return (
    <div className="App">
      <BirthdayTree />
    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

export default App;