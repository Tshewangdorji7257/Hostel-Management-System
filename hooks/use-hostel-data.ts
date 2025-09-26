"use client"

import { useState, useEffect } from "react"
import type { HostelData, Booking } from "@/lib/types"
import { hostelDataService } from "@/lib/data"
import { useAuth } from "./use-auth"

export function useHostelData() {
  const [data, setData] = useState<HostelData>({ buildings: [], bookings: [] })
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const refreshData = () => {
    const hostelData = hostelDataService.getData()
    setData(hostelData)
  }

  useEffect(() => {
    refreshData()
    setLoading(false)
  }, [])

  const bookBed = (buildingId: string, roomId: string, bedId: string): { success: boolean; error?: string } => {
    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    // Check if user already has a booking
    const existingBooking = data.bookings.find((booking) => booking.userId === user.id && booking.status === "active")

    if (existingBooking) {
      return { success: false, error: "You already have an active booking. Cancel it first to book a new bed." }
    }

    // Find the building, room, and bed
    const building = data.buildings.find((b) => b.id === buildingId)
    const room = building?.rooms.find((r) => r.id === roomId)
    const bed = room?.beds.find((b) => b.id === bedId)

    if (!building || !room || !bed) {
      return { success: false, error: "Bed not found" }
    }

    if (bed.isOccupied) {
      return { success: false, error: "Bed is already occupied" }
    }

    // Create new booking
    const newBooking: Booking = {
      id: `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      userName: user.name,
      buildingId,
      buildingName: building.name,
      roomId,
      roomNumber: room.number,
      bedId,
      bedNumber: bed.number,
      bookingDate: new Date().toISOString(),
      status: "active",
    }

    // Update bookings
    const updatedBookings = [...data.bookings, newBooking]
    hostelDataService.saveBookings(updatedBookings)

    // Refresh data to update occupancy
    refreshData()

    return { success: true }
  }

  const cancelBooking = (bookingId: string): { success: boolean; error?: string } => {
    const booking = data.bookings.find((b) => b.id === bookingId)

    if (!booking) {
      return { success: false, error: "Booking not found" }
    }

    if (booking.userId !== user?.id) {
      return { success: false, error: "You can only cancel your own bookings" }
    }

    // Update booking status
    const updatedBookings = data.bookings.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" as const } : b))

    hostelDataService.saveBookings(updatedBookings)

    // Refresh data to update occupancy
    refreshData()

    return { success: true }
  }

  const getUserBookings = (): Booking[] => {
    if (!user) return []
    return data.bookings.filter((booking) => booking.userId === user.id)
  }

  const getActiveUserBooking = (): Booking | null => {
    if (!user) return null
    return data.bookings.find((booking) => booking.userId === user.id && booking.status === "active") || null
  }

  return {
    data,
    loading,
    refreshData,
    bookBed,
    cancelBooking,
    getUserBookings,
    getActiveUserBooking,
  }
}
