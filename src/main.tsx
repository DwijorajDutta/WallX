import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#050505] text-[#F4F4F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#111115] border border-white/15 rounded-2xl p-6 space-y-3">
            <h1 className="font-display text-lg font-semibold text-white">
              Unable to render WallX
            </h1>
            <p className="text-sm text-zinc-400">{this.state.error.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>
);
