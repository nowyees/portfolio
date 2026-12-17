import { useLayoutEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { trackVisit } from '../lib/visitService';

// every page view goes to the admin's Visitors page
trackVisit(router.state.location.pathname);
router.subscribe(state => trackVisit(state.location.pathname));

export default function App() {
  useLayoutEffect(() => {
    const resize = () => {
      const scale = Math.max(1, Math.min(innerWidth / 1920, innerHeight / 960));
      document.documentElement.style.setProperty('--display-scale', String(scale));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  return <RouterProvider router={router} />;
}
