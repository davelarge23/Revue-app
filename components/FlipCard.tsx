"use client"

import React, { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

type Card = { question: string; answer: string; id: string }

export default function FlipCard({
  initialDeck,
  initialShuffle = false,
  userId,
  deckId,
}: {
  initialDeck: Card[]
  initialShuffle?: boolean
  userId?: string
  deckId?: string
}) {
  const supabase = createClient()
  const router = useRouter()
  const [cards, setCards] = useState<Card[]>(() => [...initialDeck])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [shuffleOn, setShuffleOn] = useState(initialShuffle)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [reviewSubmitted, setReviewSubmitted] = useState(false)

  useEffect(() => {
    setCards([...initialDeck])
    setIndex(0)
    setFlipped(false)
    setShuffleOn(initialShuffle)
    if (initialShuffle) shuffleRemaining(0, initialDeck)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDeck])

  function shuffleArray<T>(arr: T[]) {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  function shuffleRemaining(from = index, base = cards) {
    const head = base.slice(0, from)
    const tail = shuffleArray(base.slice(from))
    setCards([...head, ...tail])
  }

  const handleFlip = () => setFlipped((s) => !s)

  const handleNext = () => {
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  const handleAgain = () => {
    // remove current and push to end, keep pointer at same index to show next card
    setFlipped(false)
    setCards((prev) => {
      const curr = prev[index]
      if (!curr) return prev
      const next = [...prev.slice(0, index), ...prev.slice(index + 1), curr]
      return next
    })
    // do not increment index; the next item now sits at same index
  }

  const submitReview = async () => {
    if (!userId || !deckId || rating === 0) return

    await supabase.from('deck_reviews').insert({
      deck_id: deckId,
      user_id: userId,
      rating,
      comment: comment || null,
    })

    setReviewSubmitted(true)
  }

  const toggleShuffle = () => {
    setShuffleOn((s) => {
      const next = !s
      if (next) shuffleRemaining()
      return next
    })
  }

  const restart = () => {
    setCards([...initialDeck])
    setIndex(0)
    setFlipped(false)
    if (initialShuffle) shuffleRemaining(0, initialDeck)
  }

  const total = cards.length

  if (index >= total) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center">
        <h2 className="text-2xl font-semibold mb-4">Done</h2>
        <p className="mb-4">You finished all cards.</p>

        {userId && deckId && !reviewSubmitted && (
          <div className="mb-6 px-4 py-4 bg-white rounded-lg shadow">
            <h3 className="text-lg font-medium mb-3">Leave a Review</h3>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Rating</label>
              <div className="flex justify-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Comment (optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                className="border p-2 rounded w-full"
                placeholder="Share your thoughts..."
              />
            </div>
            <button
              onClick={submitReview}
              disabled={rating === 0}
              className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
            >
              Submit Review
            </button>
          </div>
        )}

        {reviewSubmitted && (
          <p className="mb-4 text-green-600">Thank you for your review!</p>
        )}

        <div className="flex justify-center gap-4">
          <button onClick={() => router.push('/dashboard')} className="px-4 py-2 bg-gray-200 rounded">
            Home
          </button>
          <button onClick={restart} className="px-4 py-2 bg-indigo-600 text-white rounded">
            Restart
          </button>
        </div>
      </div>
    )
  }

  const card = cards[index]

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleShuffle}
            className={`px-3 py-1 rounded border ${shuffleOn ? 'bg-indigo-600 text-white' : ''}`}>
            Shuffle
          </button>
          <div className="text-sm text-gray-600">{Math.min(index + 1, total)}/{total}</div>
        </div>
        <div className="text-sm text-gray-500">Flip to reveal answer</div>
      </div>

      <div
        onClick={handleFlip}
        className="relative w-full h-64 md:h-80 cursor-pointer"
        style={{ perspective: 1200 }}
      >
        <div
          className="relative w-full h-full"
          style={{
            transformStyle: 'preserve-3d',
            transition: 'transform 600ms',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* Front face: gradient rim + inner white card */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(0deg)',
            }}
            className="absolute inset-0 p-3 bg-gradient-to-br from-indigo-600 to-indigo-400 rounded-xl shadow-2xl"
          >
            <div className="w-full h-full bg-white rounded-lg p-6 flex items-center justify-center shadow-lg">
              <div className="text-lg md:text-2xl font-medium text-center">{card.question}</div>
            </div>
          </div>

          {/* Back face: gradient rim + inner white card with green answer */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 p-3 bg-gradient-to-br from-indigo-600 to-indigo-400 rounded-xl shadow-2xl"
          >
            <div className="w-full h-full bg-white rounded-lg p-6 flex flex-col items-center justify-center shadow-lg">
              <div className="text-lg md:text-2xl font-medium text-center mb-4 text-green-700">{card.answer}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-6">
        {flipped ? (
          <>
            <button onClick={handleAgain} className="px-4 py-2 bg-gray-200 rounded">Again</button>
            <button onClick={handleNext} className="px-4 py-2 bg-indigo-600 text-white rounded">Next</button>
          </>
        ) : (
          <div className="text-sm text-gray-500">Flip the card to show options</div>
        )}
      </div>
    </div>
  )
}
