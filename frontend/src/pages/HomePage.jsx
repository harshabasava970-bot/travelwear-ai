/**
 * Home Page – Landing page with hero, features, and CTA sections
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Cloud, Shirt, Package, MessageCircle, Camera, Shield, Zap, Globe } from 'lucide-react';

const features = [
  {
    icon: Cloud,
    title: 'Real-Time Weather',
    desc: 'Fetch live weather data including temperature, humidity, UV index, and 5-day forecasts for any city.',
    color: 'from-blue-500 to-cyan-500',
    link: '/weather',
  },
  {
    icon: Shirt,
    title: 'Smart Outfit Planner',
    desc: 'AI-powered clothing recommendations based on weather conditions, travel type, and your style preferences.',
    color: 'from-purple-500 to-pink-500',
    link: '/outfit',
  },
  {
    icon: Package,
    title: 'Packing Assistant',
    desc: 'Auto-generate smart packing checklists and download them as PDF for your trip.',
    color: 'from-orange-500 to-amber-500',
    link: '/packing',
  },
  {
    icon: MessageCircle,
    title: 'AI Chatbot',
    desc: 'Ask anything about travel clothing. "What should I wear in Manali?" – get instant answers.',
    color: 'from-green-500 to-emerald-500',
    link: '/chatbot',
  },
  {
    icon: Camera,
    title: 'Virtual Try-On',
    desc: 'Upload your photo and visualize how recommended outfits look on you with 3D avatar technology.',
    color: 'from-red-500 to-rose-500',
    link: '/try-on',
  },
  {
    icon: Shield,
    title: 'Travel Safety Alerts',
    desc: 'Get real-time weather warnings for storms, heat waves, heavy rain, and snowfall with safety tips.',
    color: 'from-yellow-500 to-orange-500',
    link: '/weather',
  },
];

const stats = [
  { value: '200+', label: 'Cities Supported' },
  { value: '50+', label: 'Outfit Combinations' },
  { value: '10K+', label: 'Happy Travelers' },
  { value: '99%', label: 'Accuracy Rate' },
];

const HomePage = () => (
  <div className="overflow-hidden">

    {/* ── Hero Section ─────────────────────────────────────────────────────── */}
    <section className="relative min-h-[90vh] flex items-center justify-center px-4">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.15)_0%,_transparent_60%)]" />

      {/* Floating orbs */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-sm font-medium mb-6">
          <Zap className="w-4 h-4" />
          AI-Powered Travel Fashion Assistant
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
          <span className="text-white">Dress Smart,</span>
          <br />
          <span className="gradient-text">Travel Confident</span>
        </h1>

        <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Get AI-powered clothing recommendations based on real-time weather at your destination.
          Never pack wrong again.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/weather"
            className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-indigo-500/25"
          >
            🌤 Check Weather & Outfits
          </Link>
          <Link
            to="/chatbot"
            className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold rounded-xl border border-slate-700 transition-all"
          >
            💬 Ask AI Assistant
          </Link>
        </div>

        {/* Floating weather cards */}
        <div className="mt-16 flex flex-wrap justify-center gap-4">
          {[
            { emoji: '🏔️', city: 'Manali', temp: '5°C', outfit: 'Heavy Jacket' },
            { emoji: '🏖️', city: 'Goa', temp: '32°C', outfit: 'Shorts & Tee' },
            { emoji: '🌧️', city: 'Kerala', temp: '28°C', outfit: 'Raincoat' },
            { emoji: '🏙️', city: 'Delhi', temp: '22°C', outfit: 'Light Jacket' },
          ].map((item) => (
            <div key={item.city} className="glass rounded-xl px-4 py-3 flex items-center gap-3 animate-float" style={{ animationDelay: `${Math.random() * 2}s` }}>
              <span className="text-2xl">{item.emoji}</span>
              <div className="text-left">
                <p className="text-white text-sm font-medium">{item.city} · {item.temp}</p>
                <p className="text-slate-400 text-xs">{item.outfit}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── Stats ────────────────────────────────────────────────────────────── */}
    <section className="py-16 bg-slate-800/50 border-y border-slate-800">
      <div className="max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-3xl font-bold gradient-text mb-1">{value}</div>
              <div className="text-slate-400 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── Features Grid ────────────────────────────────────────────────────── */}
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Everything You Need for Smart Travel
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            From real-time weather to AI outfit suggestions – we've got your travel wardrobe covered.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc, color, link }) => (
            <Link
              key={title}
              to={link}
              className="group glass rounded-2xl p-6 hover:border-indigo-500/30 transition-all hover:transform hover:-translate-y-1"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>

    {/* ── How It Works ─────────────────────────────────────────────────────── */}
    <section className="py-20 px-4 bg-slate-800/30">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white mb-4">How It Works</h2>
          <p className="text-slate-400">Three simple steps to perfect travel outfits</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '01', title: 'Enter Destination', desc: 'Search for any city or tourist destination worldwide.', emoji: '🔍' },
            { step: '02', title: 'Get Weather Data', desc: 'We fetch real-time weather including temperature, humidity, UV index, and forecasts.', emoji: '🌤️' },
            { step: '03', title: 'Receive Outfit Plan', desc: 'AI generates personalized clothing recommendations, packing lists, and safety alerts.', emoji: '👗' },
          ].map(({ step, title, desc, emoji }) => (
            <div key={step} className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
                {emoji}
              </div>
              <div className="text-indigo-400 text-xs font-bold tracking-widest mb-2">STEP {step}</div>
              <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-slate-400 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── CTA ──────────────────────────────────────────────────────────────── */}
    <section className="py-20 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <div className="glass rounded-3xl p-10 border border-indigo-500/20">
          <div className="text-5xl mb-4">✈️</div>
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Pack Smart?</h2>
          <p className="text-slate-400 mb-8">Join thousands of travelers who never pack wrong again.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all">
              Get Started Free
            </Link>
            <Link to="/weather" className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold rounded-xl border border-slate-700 transition-all">
              Try Without Account
            </Link>
          </div>
        </div>
      </div>
    </section>
  </div>
);

export default HomePage;
