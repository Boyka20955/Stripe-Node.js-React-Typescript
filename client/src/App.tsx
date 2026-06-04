import { useState } from 'react'

const items = [
  { name: 'Node.js and Express book', price: 50, quantity: 1 },
  { name: 'JavaScript T-Shirt', price: 20, quantity: 2 }
]

export default function App() {
  const [loading, setLoading] = useState(false)

  const handleCheckout = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      })

      const data = await response.json()
      if (data.url) window.location.href = data.url
      else throw new Error('Unable to start Stripe checkout')
    } catch (error) {
      console.error(error)
      alert('Checkout failed. Please verify your Stripe key and server setup.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-shell">
      <section className="card">
        <h1>Stripe Checkout Cart</h1>
        <p className="subtle">This UI is now powered by React, while the checkout session is created by an Express API.</p>

        <div className="items">
          {items.map((item) => (
            <article className="item" key={item.name}>
              <div>
                <h2>{item.name}</h2>
                <p>Price: ${item.price.toFixed(2)}</p>
              </div>
              <strong>x{item.quantity}</strong>
            </article>
          ))}
        </div>

        <button onClick={handleCheckout} disabled={loading}>
          {loading ? 'Redirecting…' : 'Proceed to Checkout'}
        </button>
      </section>
    </main>
  )
}
