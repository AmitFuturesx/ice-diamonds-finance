'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { createClient } from './supabase'
import type { Month } from './supabase'

type MonthContextType = {
  months: Month[]
  selectedMonth: Month | null
  setSelectedMonth: (m: Month) => void
  loading: boolean
}

const MonthContext = createContext<MonthContextType>({
  months: [],
  selectedMonth: null,
  setSelectedMonth: () => {},
  loading: true,
})

export function MonthProvider({ children }: { children: ReactNode }) {
  const [months, setMonths] = useState<Month[]>([])
  const [selectedMonth, setSelectedMonth] = useState<Month | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchMonths = async () => {
      const { data } = await supabase
        .from('months')
        .select('*')
        .order('year', { ascending: false })
        .order('month_number', { ascending: false })

      if (data && data.length > 0) {
        setMonths(data)
        setSelectedMonth(data[0])
      }
      setLoading(false)
    }
    fetchMonths()
  }, [])

  return (
    <MonthContext.Provider value={{ months, selectedMonth, setSelectedMonth, loading }}>
      {children}
    </MonthContext.Provider>
  )
}

export function useMonth() {
  return useContext(MonthContext)
}
