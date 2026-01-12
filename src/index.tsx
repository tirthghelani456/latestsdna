import 'simplebar/dist/simplebar.min.css';
import 'nprogress/nprogress.css';
import './index.css';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom';
import { unstable_HistoryRouter as HistoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import AdapterDateFns from '@material-ui/lab/AdapterDateFns';
import LocalizationProvider from '@material-ui/lab/LocalizationProvider';
import { StyledEngineProvider } from '@mui/material/styles';
import { AuthProvider } from './contexts/jwt-auth-context';
import { SettingsProvider } from './contexts/settings-context';
import { App } from './app';
import history from './history';

ReactDOM.render(
  <StrictMode>
    <StyledEngineProvider injectFirst>
      <HelmetProvider>
        <HistoryRouter history={history}>
          {/* <BrowserRouter> */}
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <SettingsProvider>
              <AuthProvider>
                <App />
                <Toaster position="bottom-right" />
              </AuthProvider>
            </SettingsProvider>
          </LocalizationProvider>
          {/* </BrowserRouter> */}
        </HistoryRouter>
      </HelmetProvider>
    </StyledEngineProvider>
  </StrictMode>,
  document.getElementById('root')
);
