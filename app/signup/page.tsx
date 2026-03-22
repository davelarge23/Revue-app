'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Toast from '@/components/Toast' // optional floating toast

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()

  const [fullName, setFullName] = useState('')
  const [birthday, setBirthday] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')  
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleSignup = async () => {
    setLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    // 1️⃣ Signup with Auth (just email + password)
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    })

    console.log('supabase.auth.signUp ->', { signUpData, signUpError })

    if (signUpError) {
      setErrorMsg(signUpError.message)
      setLoading(false)
      return
    }

    // 2️⃣ If the signup returned a session, create the profile from the client.
    // If no session is returned (common when email confirmation is required),
    // the client request to insert into an RLS-protected table will be 401.
    if (signUpData?.user) {
      // If user is already authenticated (session present), insert the profile
      if (signUpData.session) {
        const insertResp = await supabase
          .from('profiles')
          .insert({
            id: signUpData.user.id, // matches auth.uid()
            full_name: fullName,
            birthday: birthday || null,
            phone: phone || null,
            email,
          })
          .select()

        console.log('profiles insert ->', insertResp)

        if (insertResp.error) {
          setErrorMsg('Signup succeeded but failed to create profile: ' + insertResp.error.message)
          setLoading(false)
          return
        }

        // Signed in and profile created
        setSuccessMsg('Account created successfully!')
        setLoading(false)
        router.push('/dashboard')
      } else {
        // No session (likely requires email confirmation). The DB trigger
        // `handle_new_user()` will create the profile server-side, so just
        // inform the user to confirm their email.
        setSuccessMsg('Signup successful — please check your email to confirm your account.')
        setLoading(false)
        return
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold text-indigo-600 mb-6 text-center">
          Sign Up for Revue
        </h1>

        {errorMsg && <Toast message={errorMsg} type="error" />}
        {successMsg && <Toast message={successMsg} type="success" />}

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <input
            type="date"
            placeholder="Birthday"
            value={birthday}
            onChange={(e) => setBirthday(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <input
            type="tel"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <button
          onClick={handleSignup}
          disabled={loading}
          className="w-full mt-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
        >
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>

        <p className="text-center text-gray-500 mt-4">
          Already have an account?{' '}
          <a href="/login" className="text-indigo-600 hover:underline">
            Login
          </a>
        </p>
      </div>
    </div>
  )
}