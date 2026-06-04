import express, { type Request, type Response } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Stripe from 'stripe'

dotenv.config()

const app = express()
const port = Number(process.env.PORT || 3000)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.use(cors({ origin: true }))
app.use(express.json())

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-06-20'
})

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, message: 'React + TypeScript + Node.js server is running' })
})

app.post('/api/create-checkout-session', async (req: Request, res: Response) => {
  try {
    const items = (req.body as { items?: Array<{ name: string; price: number; quantity: number }> }).items || []

    const line_items = items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.name },
        unit_amount: Math.round(item.price * 100)
      },
      quantity: item.quantity
    }))

    const session = await stripe.checkout.sessions.create({
      line_items,
      mode: 'payment',
      shipping_address_collection: { allowed_countries: ['US', 'BR'] },
      success_url: `${process.env.BASE_URL || 'http://localhost:3000'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.BASE_URL || 'http://localhost:3000'}/cancel`
    })

    res.json({ url: session.url })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    res.status(500).json({ error: 'Unable to create checkout session' })
  }
})

app.get('/api/checkout/success', async (req: Request, res: Response) => {
  try {
    const sessionId = req.query.session_id as string
    if (!sessionId) {
      res.status(400).json({ ok: false, message: 'Missing session_id' })
      return
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent.payment_method']
    })

    res.json({ ok: true, session })
  } catch (error) {
    console.error('Checkout success lookup error:', error)
    res.status(500).json({ ok: false, message: 'Unable to retrieve checkout session' })
  }
})

app.use(express.static(path.join(__dirname, '..', 'client', 'dist')))

app.get('*', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'))
})

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`)
})
