import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import Link from 'next/link'

export default async function Dashboard() {
  const supabase = createClient(cookies())

  // ✅ Get authenticated user
  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    return <div className="p-8 text-red-600">Please log in to view your dashboard.</div>
  }

  // ✅ Fetch USER DECKS
  const { data: userDecksRaw, error: decksError } = await supabase
    .from('decks')
    .select('id, title, description, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (decksError) {
    return <div className="p-8 text-red-600">Error: {decksError.message}</div>
  }

  // ✅ Fetch PUBLIC DECKS
  const { data: publicDecksRaw, error: publicError } = await supabase
    .from('decks')
    .select('id, title, description, created_at')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(8)

  if (publicError) {
    return <div className="p-8 text-red-600">Error: {publicError.message}</div>
  }

  // ✅ Fetch ALL CARDS (only deck_id)
  const { data: cardsData, error: cardsError } = await supabase
    .from('cards')
    .select('deck_id')

  if (cardsError) {
    return <div className="p-8 text-red-600">Error: {cardsError.message}</div>
  }

  // ✅ Build card count map
  const cardCountMap: Record<string, number> = {}

  cardsData?.forEach((card) => {
    cardCountMap[card.deck_id] = (cardCountMap[card.deck_id] || 0) + 1
  })

  // ✅ Attach counts to USER decks
  const userDecks = userDecksRaw.map((deck) => ({
    ...deck,
    cardCount: cardCountMap[deck.id] || 0
  }))

  // ✅ Attach counts to PUBLIC decks
  const publicDecks = publicDecksRaw.map((deck) => ({
    ...deck,
    cardCount: cardCountMap[deck.id] || 0
  }))

  return (
    <div className="min-h-screen bg-indigo-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md py-4 px-6 flex justify-between items-center">
        <div className="text-2xl font-bold text-indigo-600">Revue Dashboard</div>

        <div className="relative group">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
            Profile
          </button>

          <div className="absolute right-0 mt-1 w-40 bg-white shadow-lg rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
            <ul className="flex flex-col text-gray-700">
              <li className="px-4 py-2 hover:bg-indigo-50">
                <Link href="/profile">My Profile</Link>
              </li>
              <li className="px-4 py-2 hover:bg-indigo-50">
                <Link href="/account">Account Settings</Link>
              </li>
              <li className="px-4 py-2 hover:bg-indigo-50">
                <Link href="/logout">Logout</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto p-6">

        {/* 🌍 Public Decks */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Explore Public Decks
          </h2>

          <div className="flex space-x-4 overflow-x-auto pb-4">
            {publicDecks?.map((deck) => (
              <Link
                key={deck.id}
                href={`/deck/${deck.id}`}
                className="flex-shrink-0 w-64 bg-white rounded-lg p-4 shadow hover:shadow-lg transition"
              >
                <h3 className="font-bold text-lg text-gray-800">
                  {deck.title}
                </h3>

                <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                  {deck.description
                    ? deck.description.substring(0, 100) + '...'
                    : 'No description'}
                </p>

                <div className="mt-4 text-sm">
                  <span className="text-indigo-600 font-semibold">
                    {deck.cardCount} Cards
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <hr className="my-8" />

        {/* 📚 Your Decks */}
        <section>
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Your Decks
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

            {/* ➕ Create Deck */}
            <Link
              href="/dashboard/create-deck"
              className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-400 rounded-lg bg-white p-6 hover:bg-indigo-50 transition"
            >
              <span className="text-indigo-600 font-bold text-lg">
                + Create Deck
              </span>
            </Link>

            {/* 📦 User Decks */}
            {userDecks?.map((deck) => (
              <Link
                key={deck.id}
                href={`/deck/${deck.id}`}
                className="bg-white rounded-lg p-4 shadow hover:shadow-lg transition flex flex-col justify-between"
              >
                <h3 className="font-bold text-lg text-gray-800">
                  {deck.title}
                </h3>

                <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                  {deck.description
                    ? deck.description.substring(0, 100) + '...'
                    : 'No description'}
                </p>

                <div className="mt-4 text-sm">
                  <span className="text-indigo-600 font-semibold">
                    {deck.cardCount} Cards
                  </span>
                </div>
              </Link>
            ))}

          </div>
        </section>
      </main>
    </div>
  )
}