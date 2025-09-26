import type { HostelData, Building, Room, Bed } from "./types"

// Generate sample hostel data
function generateBeds(count: number, roomId: string): Bed[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${roomId}-bed-${index + 1}`,
    number: index + 1,
    isOccupied: Math.random() < 0.3, // 30% occupancy rate
    occupiedBy: Math.random() < 0.3 ? `user-${Math.random().toString(36).substr(2, 9)}` : undefined,
    occupiedByName: Math.random() < 0.3 ? `Student ${Math.floor(Math.random() * 100)}` : undefined,
  }))
}

function generateRooms(buildingId: string, roomCount: number): Room[] {
  const roomTypes: Array<"single" | "double" | "triple" | "quad"> = ["single", "double", "triple", "quad"]
  const bedCounts = { single: 1, double: 2, triple: 3, quad: 4 }

  return Array.from({ length: roomCount }, (_, index) => {
    const roomNumber = `${(index + 1).toString().padStart(3, "0")}`
    const type = roomTypes[Math.floor(Math.random() * roomTypes.length)]
    const totalBeds = bedCounts[type]
    const beds = generateBeds(totalBeds, `${buildingId}-room-${roomNumber}`)
    const availableBeds = beds.filter((bed) => !bed.isOccupied).length

    return {
      id: `${buildingId}-room-${roomNumber}`,
      number: roomNumber,
      buildingId,
      totalBeds,
      availableBeds,
      beds,
      type,
      amenities: [
        "Wi-Fi",
        "Study Desk",
        "Wardrobe",
        ...(Math.random() > 0.5 ? ["Air Conditioning"] : []),
        ...(Math.random() > 0.7 ? ["Balcony"] : []),
        ...(type === "single" ? ["Private Bathroom"] : ["Shared Bathroom"]),
      ],
    }
  })
}

function generateBuildings(): Building[] {
  const buildingNames = [
    "Aurora Hall",
    "Sunrise Residence",
    "Maple Lodge",
    "Cedar Heights",
    "Oakwood Manor",
    "Pine Valley",
    "Birch Tower",
    "Willow Gardens",
    "Elm Court",
    "Aspen Heights",
  ]

  const buildingDescriptions = [
    "Modern residence with state-of-the-art facilities",
    "Cozy accommodation with a homely atmosphere",
    "Spacious rooms with excellent natural lighting",
    "Contemporary design with eco-friendly features",
    "Traditional architecture with modern amenities",
    "Quiet location perfect for studying",
    "Central location with easy campus access",
    "Newly renovated with premium facilities",
    "Garden view rooms with peaceful surroundings",
    "High-rise building with panoramic views",
  ]

  return buildingNames.map((name, index) => {
    const roomCount = Math.floor(Math.random() * 20) + 15 // 15-35 rooms per building
    const buildingId = `building-${index + 1}`
    const rooms = generateRooms(buildingId, roomCount)

    const totalBeds = rooms.reduce((sum, room) => sum + room.totalBeds, 0)
    const availableBeds = rooms.reduce((sum, room) => sum + room.availableBeds, 0)

    return {
      id: buildingId,
      name,
      description: buildingDescriptions[index],
      totalRooms: roomCount,
      totalBeds,
      availableBeds,
      rooms,
      amenities: [
        "Wi-Fi",
        "Laundry Room",
        "Common Kitchen",
        "Study Lounge",
        "Recreation Room",
        ...(Math.random() > 0.5 ? ["Gym"] : []),
        ...(Math.random() > 0.6 ? ["Cafeteria"] : []),
        ...(Math.random() > 0.7 ? ["Library"] : []),
        ...(Math.random() > 0.8 ? ["Parking"] : []),
      ],
      image: `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(`${name} hostel building exterior`)}`,
    }
  })
}

// Generate initial data
export const initialHostelData: HostelData = {
  buildings: generateBuildings(),
  bookings: [], // Will be populated from localStorage
}

// Data management functions
class HostelDataService {
  private storageKey = "hostel-data"
  private bookingsKey = "hostel-bookings"

  getData(): HostelData {
    if (typeof window === "undefined") {
      return initialHostelData
    }

    try {
      // Get buildings data (static for now)
      const buildings = initialHostelData.buildings

      // Get bookings from localStorage
      const bookingsData = localStorage.getItem(this.bookingsKey)
      const bookings = bookingsData ? JSON.parse(bookingsData) : []

      // Update bed occupancy based on bookings
      const updatedBuildings = this.updateBedOccupancy(buildings, bookings)

      return {
        buildings: updatedBuildings,
        bookings,
      }
    } catch (error) {
      console.error("Error loading hostel data:", error)
      return initialHostelData
    }
  }

  private updateBedOccupancy(buildings: Building[], bookings: any[]): Building[] {
    // Create a map of occupied beds
    const occupiedBeds = new Map()
    bookings.forEach((booking) => {
      if (booking.status === "active") {
        occupiedBeds.set(booking.bedId, {
          userId: booking.userId,
          userName: booking.userName,
        })
      }
    })

    // Update buildings with occupancy data
    return buildings
      .map((building) => ({
        ...building,
        rooms: building.rooms.map((room) => {
          const updatedBeds = room.beds.map((bed) => {
            const occupancy = occupiedBeds.get(bed.id)
            return {
              ...bed,
              isOccupied: !!occupancy,
              occupiedBy: occupancy?.userId,
              occupiedByName: occupancy?.userName,
            }
          })

          const availableBeds = updatedBeds.filter((bed) => !bed.isOccupied).length

          return {
            ...room,
            beds: updatedBeds,
            availableBeds,
          }
        }),
      }))
      .map((building) => ({
        ...building,
        availableBeds: building.rooms.reduce((sum, room) => sum + room.availableBeds, 0),
      }))
  }

  saveBookings(bookings: any[]): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.bookingsKey, JSON.stringify(bookings))
    }
  }

  getBookings(): any[] {
    if (typeof window === "undefined") {
      return []
    }

    try {
      const bookingsData = localStorage.getItem(this.bookingsKey)
      return bookingsData ? JSON.parse(bookingsData) : []
    } catch (error) {
      console.error("Error loading bookings:", error)
      return []
    }
  }
}

export const hostelDataService = new HostelDataService()
