/**
 * Footer Component
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Plane, Heart } from 'lucide-react';

const Footer = () => (
  <footer className="bg-slate-900 border-t border-slate-800 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

        {/* Brand */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">TravelWear AI</span>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
            Smart weather-based outfit planning for travelers. Pack right, dress smart, travel confidently.
          </p>
        </div>

        {/* Features */}
        <div>
          <h4 className="text-slate-300 font-semibold text-sm mb-3">Features</h4>
          <ul className="space-y-2">
            {[
              { to: '/weather', label: 'Weather Forecast' },
              { to: '/outfit', label: 'Outfit Planner' },
              { to: '/packing', label: 'Packing Assistant' },
              { to: '/chatbot', label: 'AI Chatbot' },
              { to: '/try-on', label: 'Virtual Try-On' },
            ].map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className="text-slate-400 hover:text-indigo-400 text-sm transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Account */}
        <div>
          <h4 className="text-slate-300 font-semibold text-sm mb-3">Account</h4>
          <ul className="space-y-2">
            {[
              { to: '/login', label: 'Login' },
              { to: '/register', label: 'Sign Up' },
              { to: '/dashboard', label: 'Dashboard' },
              { to: '/profile', label: 'Profile' },
            ].map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className="text-slate-400 hover:text-indigo-400 text-sm transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-slate-500 text-sm flex items-center gap-1">
          Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> for travelers worldwide
        </p>
        <p className="text-slate-500 text-sm">
          © {new Date().getFullYear()} TravelWear AI. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
