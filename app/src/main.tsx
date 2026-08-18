import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/nunito-sans/400.css';
import '@fontsource/nunito-sans/600.css';
import '@fontsource/nunito-sans/700.css';
import '@fontsource/nunito-sans/800.css';
import './index.css';

interface RuntimeErrorState {
  error: Error | null;
}

class RuntimeErrorBoundary extends React.Component<React.PropsWithChildren, RuntimeErrorState> {
  declare readonly props: React.PropsWithChildren;
  state: RuntimeErrorState = { error: null };

  static getDerivedStateFromError(error: Error): RuntimeErrorState {
    return { error };
  }

  componentDidCatch(error: Error, details: React.ErrorInfo) {
    console.error('React render failure:', error, details.componentStack);
  }

  render() {
    if (this.state.error) return <RuntimeFailure title="React render failure" error={this.state.error} />;
    return this.props.children;
  }
}

function RuntimeFailure({ title, error }: { title: string; error: unknown }) {
  const details = error instanceof Error ? `${error.name}: ${error.message}\n\n${error.stack ?? ''}` : String(error);
  return (
    <main id="runtime-error" style={{ minHeight: '100vh', padding: 32, background: '#fff', color: '#7f1d1d', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>{title}</h1>
      <p>The application could not start. This diagnostic is intentionally visible.</p>
      <pre style={{ marginTop: 16, padding: 16, whiteSpace: 'pre-wrap', border: '1px solid #fecaca', background: '#fef2f2' }}>{details}</pre>
    </main>
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Missing #root mount element in index.html');
const root = createRoot(rootElement);

function showGlobalFailure(title: string, error: unknown) {
  root.render(<RuntimeFailure title={title} error={error} />);
}

window.addEventListener('error', (event) => showGlobalFailure('Browser runtime error', event.error ?? event.message));
window.addEventListener('unhandledrejection', (event) => showGlobalFailure('Unhandled promise rejection', event.reason));

async function clearObsoleteBrowserState() {
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  }
  if ('caches' in window) {
    const names = await caches.keys();
    await Promise.all(names.map((name) => caches.delete(name)));
  }
}

async function start() {
  const { default: App } = await import('./App.tsx');
  root.render(
    <React.StrictMode>
      <RuntimeErrorBoundary>
        <App />
      </RuntimeErrorBoundary>
    </React.StrictMode>,
  );
  void clearObsoleteBrowserState().catch((error) => {
    console.warn('Unable to clear obsolete browser state:', error);
  });
}

start().catch((error) => showGlobalFailure('Application startup failure', error));
