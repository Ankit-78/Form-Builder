import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { store } from './store';
import { theme } from './theme';
import AppLayout from './components/Layout/AppLayout';
import Home from './pages/Home';
import FormBuilder from './pages/FormBuilder';
import FormPreview from './pages/FormPreview';
import MyForms from './pages/MyForms';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Home />} />
              <Route path="create" element={<FormBuilder />} />
              <Route path="preview" element={<FormPreview />} />
              <Route path="myforms" element={<MyForms />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
      </ThemeProvider>
    </Provider>
  );
}

export default App;