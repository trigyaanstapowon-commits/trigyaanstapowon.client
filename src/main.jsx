import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

/* -------------------------------------------------------------------------- */
/*  GLOBAL STYLES                                                              */
/*  – Bootstrap first (base grid / utilities)                                  */
/*  – Icons second                                                             */
/*  – Custom theme last (so it can override Bootstrap)                         */
/* -------------------------------------------------------------------------- */
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles.css';

import App from './App.jsx';

/* -------------------------------------------------------------------------- */
/*  SIMPLE ERROR BOUNDARY (friendly fallback if a page crashes)                */
/* -------------------------------------------------------------------------- */
class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Replace with real logging (Sentry, LogRocket, etc.) before launch
    // eslint-disable-next-line no-console
    console.error('App error:', error, info);
  }

  handleReload = () => {
    window.location.href = '/';
  };

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            fontFamily: "'Manrope', 'Inter', 'Segoe UI', system-ui, sans-serif",
            background:
              'radial-gradient(ellipse at 80% 15%, rgba(230, 200, 122, 0.14), transparent 55%), #faf7f2',
            color: '#1a120b',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: 480 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 64,
                height: 64,
                borderRadius: '50%',
                background:
                  'linear-gradient(135deg, #e6c87a 0%, #d4af37 100%)',
                color: '#1a120b',
                fontSize: '1.6rem',
                marginBottom: '1.5rem',
                boxShadow: '0 10px 28px rgba(212, 175, 55, 0.4)',
              }}
              aria-hidden="true"
            >
              ✦
            </div>

            <h1
              style={{
                fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif",
                fontSize: '2rem',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                marginBottom: '0.75rem',
                color: '#1a120b',
              }}
            >
              Something went wrong.
            </h1>

            <p
              style={{
                color: '#5c4d3c',
                lineHeight: 1.7,
                fontSize: '0.98rem',
              }}
            >
              An unexpected error occurred. You can try again, or return to the
              home page.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
                justifyContent: 'center',
                marginTop: '1.5rem',
              }}
            >
              <button
                onClick={this.handleRetry}
                style={{
                  padding: '0.8rem 1.6rem',
                  borderRadius: 50,
                  border: '1px solid #d4af37',
                  background:
                    'linear-gradient(135deg, #e6c87a 0%, #d4af37 100%)',
                  color: '#1a120b',
                  fontWeight: 700,
                  fontFamily: 'inherit',
                  fontSize: '0.94rem',
                  cursor: 'pointer',
                  boxShadow: '0 8px 22px rgba(212, 175, 55, 0.35)',
                }}
              >
                Try again
              </button>

              <button
                onClick={this.handleReload}
                style={{
                  padding: '0.8rem 1.6rem',
                  borderRadius: 50,
                  border: '1px solid #d4af37',
                  background: 'transparent',
                  color: '#1a120b',
                  fontWeight: 700,
                  fontFamily: 'inherit',
                  fontSize: '0.94rem',
                  cursor: 'pointer',
                }}
              >
                Return home
              </button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

/* -------------------------------------------------------------------------- */
/*  MOUNT                                                                      */
/* -------------------------------------------------------------------------- */
const rootElement = document.getElementById('root');

if (!rootElement) {
  // Fail loudly in dev if index.html is missing #root
  throw new Error(
    'Root element #root not found. Please ensure index.html contains <div id="root"></div>.'
  );
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </BrowserRouter>
    </RootErrorBoundary>
  </React.StrictMode>
);