'use client'

import Lottie from 'lottie-react'
import heroAnimation from '@/public/lottie/cards.json' // make sure to add your Lottie JSON
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setIsLoggedIn(!!session)
      setLoading(false)
    }

    checkSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session)
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white">
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md shadow-md z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="text-2xl font-bold text-indigo-600">Revue</div>
          <ul className="flex items-center space-x-6">
            <li><a href="#about" className="hover:text-indigo-500">About</a></li>
            <li><a href="#download" className="hover:text-indigo-500">Download</a></li>
            <li>
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  className="ml-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="ml-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  Login
                </Link>
              )}
            </li>
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex items-center justify-center min-h-screen px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          
          {/* Hero Text */}
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-extrabold text-indigo-700">
              Revue - Learn Smarter, Not Harder
            </h1>
            <p className="text-lg text-gray-700">
              Create, review, and share flashcards with ease. Your study companion for faster learning.
            </p>
            <div className="flex space-x-4 mt-4">
              <Link
                href="#download"
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Get Started
              </Link>
              <Link
                href="#about"
                className="px-6 py-3 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition"
              >
                Learn More
              </Link>
            </div>
          </div>

          {/* Hero Lottie */}
          <div className="flex justify-center">
            <Lottie 
              animationData={heroAnimation} 
              loop={true} 
              className="w-full max-w-md"
            />
          </div>
        </div>
      </section>

      {/* Placeholder Sections */}
      <section id="about" className="py-32 bg-white text-center">
        <h2 className="text-4xl font-bold mb-6">About Revue</h2>
        <p className="max-w-2xl mx-auto text-gray-700">
          Revue helps you memorize efficiently using flashcards and spaced repetition. 
          Create decks, review cards, and track your progress — all in one app.
        </p>
      </section>

      <section id="download" className="py-32 bg-indigo-50 text-center">
        <h2 className="text-4xl font-bold mb-6">Download</h2>
        <p className="max-w-2xl mx-auto text-gray-700 mb-6">
          Available as a web app. Access your decks anywhere, anytime.
        </p>
        <Link
          href={isLoggedIn ? "/dashboard" : "/login"}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          {isLoggedIn ? "Go to Dashboard" : "Access Web App"}
        </Link>
      </section>
    </div>
  )
}
