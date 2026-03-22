'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import FlipCard from '@/components/FlipCard'

type Card = { id: string; front_text: string; back_text: string }
type Deck = { id: string; title: string; description: string; is_public: boolean; user_id: string }

export default function DeckPage() {
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  const [deck, setDeck] = useState<Deck | null>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user }, error: userErr } = await supabase.auth.getUser()
      if (userErr) {
        setError('Authentication error')
        setLoading(false)
        return
      }
      setUser(user)

      // Fetch deck
      const { data: deckData, error: deckErr } = await supabase
        .from('decks')
        .select('*')
        .eq('id', id)
        .single()

      if (deckErr) {
        setError('Deck not found')
        setLoading(false)
        return
      }

      // Check permissions
      if (!deckData.is_public && deckData.user_id !== user?.id) {
        setError('Access denied')
        setLoading(false)
        return
      }

      setDeck(deckData)

      // Fetch cards
      const { data: cardsData, error: cardsErr } = await supabase
        .from('cards')
        .select('*')
        .eq('deck_id', id)
        .order('created_at')

      if (cardsErr) {
        setError('Failed to load cards')
      } else {
        setCards(cardsData || [])
      }

      setLoading(false)
    }

    fetchData()
  }, [id])

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>
  if (!deck) return <div className="min-h-screen flex items-center justify-center">Deck not found</div>

  const cardData = cards.map(c => ({ question: c.front_text, answer: c.back_text, id: c.id }))

  return (
    <div className="min-h-screen bg-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-indigo-600">{deck.title}</h1>
          <p className="text-gray-600 mt-2">{deck.description || 'No description'}</p>
          <p className="text-sm text-gray-500 mt-1">{cards.length} cards</p>
        </div>

        <FlipCard initialDeck={cardData} initialShuffle={false} userId={user?.id} deckId={id} />
      </div>
    </div>
  )
}