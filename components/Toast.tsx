'use client'

import { useEffect, useState } from 'react'

interface ToastProps {
  message: string
  type?: 'success' | 'error'
  duration?: number
}

export default function Toast({ message, type = 'success', duration = 3000 }: ToastProps) {
  const [show, setShow] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), duration)
    return () => clearTimeout(timer)
  }, [duration])

  if (!show) return null

  const bgColor = type === 'error' ? 'bg-red-500' : 'bg-green-500'

  return (
    <div
      className={`fixed top-6 right-6 ${bgColor} text-white px-4 py-2 rounded shadow-lg z-50 animate-slide-in`}
    >
      {message}
    </div>
  )
}