'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import Toast from '@/components/Toast'

type Card = { front_text: string; back_text: string }

export default function CreateDeckPage() {
  const supabase = createClient()

  // Auth session
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Deck form
  const [deckTitle, setDeckTitle] = useState('')
  const [deckDesc, setDeckDesc] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  // Card form (one-by-one)
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [cards, setCards] = useState<Card[]>([])

  // Bulk add modal
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [bulkRaw, setBulkRaw] = useState('')
  const [bulkCards, setBulkCards] = useState<Card[]>([])

  // Notifications
  const [toast, setToast] = useState<{ msg: string; type: 'error' | 'success' } | null>(null)

  // Get current user
  useEffect(() => {
    const getUser = async () => {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error) {
        showToast('Authentication error', 'error')
        setLoading(false)
        return
      }
      setUser(user)
      setLoading(false)
    }
    getUser()
  }, [])

  const showToast = (msg: string, type: 'error' | 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const addCardOneByOne = () => {
    if (!front.trim() || !back.trim()) {
      showToast('Both question and answer are required', 'error')
      return
    }
    setCards([...cards, { front_text: front, back_text: back }])
    setFront('')
    setBack('')
    showToast('Card added', 'success')
  }

  const removeCard = (index: number) => {
    setCards(cards.filter((_, i) => i !== index))
  }

  const parseBulkRaw = (input: string) => {
    const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    const result: Card[] = []
    for (const line of lines) {
      const parts = line.split('|||')
      if (parts.length >= 2) {
        result.push({
          front_text: parts[0].trim(),
          back_text: parts.slice(1).join('|||').trim(),
        })
      }
    }
    return result
  }

  const confirmBulkAdd = () => {
    const parsed = parseBulkRaw(bulkRaw)
    if (parsed.length === 0) {
      showToast('No valid cards parsed. Use format: Q ||| A', 'error')
      return
    }
    setBulkCards(parsed)
    setCards([...cards, ...parsed])
    setBulkRaw('')
    setShowBulkModal(false)
    showToast(`${parsed.length} cards added`, 'success')
  }

  const createDeck = async () => {
    if (!user) {
      showToast('Not authenticated', 'error')
      return
    }

    if (!deckTitle.trim()) {
      showToast('Deck title is required', 'error')
      return
    }

    if (cards.length === 0) {
      showToast('Add at least one card', 'error')
      return
    }

    setLoading(true)

    try {
      // 1. Create deck
      const { data: deckData, error: deckErr } = await supabase
        .from('decks')
        .insert({
          user_id: user.id,
          title: deckTitle,
          description: deckDesc || null,
          is_public: isPublic,
        })
        .select()

      if (deckErr) {
        showToast('Failed to create deck: ' + deckErr.message, 'error')
        setLoading(false)
        return
      }

      const deckId = deckData?.[0]?.id
      if (!deckId) {
        showToast('Deck created but ID missing', 'error')
        setLoading(false)
        return
      }

      // 2. Insert cards
      const cardsToInsert = cards.map((card) => ({
        deck_id: deckId,
        front_text: card.front_text,
        back_text: card.back_text,
      }))

      const { data: cardsData, error: cardsErr } = await supabase
        .from('cards')
        .insert(cardsToInsert)
        .select()

      if (cardsErr) {
        showToast('Deck created but failed to insert cards: ' + cardsErr.message, 'error')
        setLoading(false)
        return
      }

      // Success
      showToast(`Deck created with ${cardsData?.length || 0} cards!`, 'success')
      setDeckTitle('')
      setDeckDesc('')
      setIsPublic(false)
      setCards([])
      setFront('')
      setBack('')
    } catch (err) {
      showToast('Error: ' + (err as any).message, 'error')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-indigo-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Please log in</h1>
          <a href="/login" className="text-indigo-600 hover:underline">
            Go to Login
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-indigo-50 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-lg p-6 shadow">
        <h1 className="text-3xl font-bold text-indigo-600 mb-6">Create a New Deck</h1>

        {toast && <Toast message={toast.msg} type={toast.type} />}

        {/* Deck Title & Description */}
        <div className="mb-6 space-y-4">
          <input
            type="text"
            placeholder="Deck Title"
            value={deckTitle}
            onChange={(e) => setDeckTitle(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <textarea
            placeholder="Deck Description (optional)"
            value={deckDesc}
            onChange={(e) => setDeckDesc(e.target.value)}
            rows={3}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span className="text-sm">Make this deck public</span>
          </label>
        </div>

        <hr className="my-6" />

        {/* Add Cards (One-by-One) */}
        <h2 className="text-lg font-semibold mb-4">Add Cards</h2>

        <div className="space-y-4 mb-6">
          <input
            type="text"
            placeholder="Question"
            value={front}
            onChange={(e) => setFront(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <textarea
            placeholder="Answer"
            value={back}
            onChange={(e) => setBack(e.target.value)}
            rows={3}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <div className="flex gap-3">
            <button
              onClick={addCardOneByOne}
              className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
            >
              Add Card
            </button>

            <button
              onClick={() => setShowBulkModal(true)}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              Bulk Add
            </button>
          </div>
        </div>

        {/* Cards List */}
        {cards.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold mb-3">Cards ({cards.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {cards.map((card, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded border border-gray-200 flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{card.front_text}</p>
                    <p className="text-sm text-gray-600">{card.back_text}</p>
                  </div>
                  <button
                    onClick={() => removeCard(idx)}
                    className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-sm rounded hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Create Deck Button */}
        <button
          onClick={createDeck}
          disabled={loading || cards.length === 0}
          className="w-full py-3 bg-indigo-600 text-white font-semibold rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create Deck'}
        </button>

        {/* Bulk Add Modal */}
        {showBulkModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full">
              <h2 className="text-lg font-semibold mb-4">Bulk Add Cards</h2>

              <p className="text-sm text-gray-600 mb-3">
                Paste Q and A pairs, one per line, using <strong>Q ||| A</strong> format.
              </p>

              <textarea
                value={bulkRaw}
                onChange={(e) => setBulkRaw(e.target.value)}
                rows={8}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none mb-4"
                placeholder={`What is React? ||| A JS library for building UIs\nWhat is JSX? ||| A syntax extension`}
              />

              <div className="flex gap-3">
                <button
                  onClick={confirmBulkAdd}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                >
                  Add Cards
                </button>

                <button
                  onClick={() => {
                    setShowBulkModal(false)
                    setBulkRaw('')
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
