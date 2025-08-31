import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';  // make sure App.js exists in src

ReactDOM.render(
  <React.StrictMode>
    <App />   {/* <- This actually uses the App component */}
  </React.StrictMode>,
  document.getElementById('root')
);
