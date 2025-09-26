// Simple authentication system using localStorage
export interface User {
  id: string
  email: string
  name: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

class AuthService {
  private storageKey = "hostel-auth"

  getAuthState(): AuthState {
    if (typeof window === "undefined") {
      return { user: null, isAuthenticated: false }
    }

    try {
      const stored = localStorage.getItem(this.storageKey)
      if (stored) {
        const user = JSON.parse(stored)
        return { user, isAuthenticated: true }
      }
    } catch (error) {
      console.error("Error reading auth state:", error)
    }

    return { user: null, isAuthenticated: false }
  }

  async login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Simple validation - in real app, this would be server-side
    if (!email || !password) {
      return { success: false, error: "Email and password are required" }
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters" }
    }

    // Create user object
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name: email.split("@")[0], // Use email prefix as name
    }

    // Store in localStorage
    localStorage.setItem(this.storageKey, JSON.stringify(user))

    return { success: true }
  }

  async signup(email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Simple validation
    if (!email || !password || !name) {
      return { success: false, error: "All fields are required" }
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters" }
    }

    // Create user object
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
    }

    // Store in localStorage
    localStorage.setItem(this.storageKey, JSON.stringify(user))

    return { success: true }
  }

  logout(): void {
    localStorage.removeItem(this.storageKey)
  }
}

export const authService = new AuthService()
