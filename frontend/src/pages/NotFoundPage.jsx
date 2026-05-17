/**
 * 404 Not Found Page
 */

import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
    <div className="text-center">
      <div className="text-8xl mb-6 animate-float">✈️</div>
      <h1 className="text-6xl font-bold gradient-text mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-white mb-3">Page Not Found</h2>
      <p className="text-slate-400 mb-8 max-w-sm mx-auto">
        Looks like this destination doesn't exist. Let's get you back on track.
      </p>
      <Link
        to="/"
        className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all"
      >
        Back to Home
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
