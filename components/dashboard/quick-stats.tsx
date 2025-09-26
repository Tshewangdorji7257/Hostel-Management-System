"use client"

import { StatsCard } from "./stats-card"
import { Building2, Bed, Users, Calendar } from "lucide-react"
import { useHostelData } from "@/hooks/use-hostel-data"

export function QuickStats() {
  const { data, getUserBookings } = useHostelData()

  const totalBuildings = data.buildings.length
  const totalBeds = data.buildings.reduce((sum, building) => sum + building.totalBeds, 0)
  const availableBeds = data.buildings.reduce((sum, building) => sum + building.availableBeds, 0)
  const occupancyRate = totalBeds > 0 ? Math.round(((totalBeds - availableBeds) / totalBeds) * 100) : 0

  const userBookings = getUserBookings()
  const activeBookings = userBookings.filter((booking) => booking.status === "active").length

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatsCard title="Total Buildings" value={totalBuildings} description="Across campus" icon={Building2} />
      <StatsCard title="Available Beds" value={availableBeds} description={`Out of ${totalBeds} total`} icon={Bed} />
      <StatsCard
        title="Occupancy Rate"
        value={`${occupancyRate}%`}
        description="Current occupancy"
        icon={Users}
        trend={{ value: 5, isPositive: true }}
      />
      <StatsCard title="Your Bookings" value={activeBookings} description="Active bookings" icon={Calendar} />
    </div>
  )
}
