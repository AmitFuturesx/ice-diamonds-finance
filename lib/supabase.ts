import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'placeholder-key'
  )
}

export type PaymentStatus = 'שולם' | 'שולם חלקית' | 'לא שולם'

export type Month = {
  id: string
  name: string
  year: number
  month_number: number
}

export type FixedExpense = {
  id: string
  month_id: string
  name: string
  amount: number
  notes: string | null
  status: PaymentStatus
}

export type VariableExpense = {
  id: string
  month_id: string
  name: string
  amount: number
  notes: string | null
  date: string | null
  status: PaymentStatus
}

export type Debt = {
  id: string
  month_id: string
  name: string
  monthly_payment: number
  current_balance: number
  payment_date: string | null
  original_amount: number
}

export type IncomeEntry = {
  id: string
  month_id: string
  source: string
  amount: number
  channel: string
  date: string
}

export type Delivery = {
  id: string
  month_id: string
  date: string
  route_from: string
  route_to: string
  price: number
  notes: string | null
}
