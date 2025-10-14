// Simple admin authentication using localStorage (separate from regular user auth)
export interface AdminUser {
  id: string
  email: string
  name: string
}

export interface AdminAuthState {
  user: AdminUser | null
  isAuthenticated: boolean
}

class AdminAuthService {
  private storageKey = "hostel-admin-auth"

  getAuthState(): AdminAuthState {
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
      console.error("Error reading admin auth state:", error)
    }

    return { user: null, isAuthenticated: false }
  }

  async login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    await new Promise((resolve) => setTimeout(resolve, 500))

    if (!email || !password) {
      return { success: false, error: "Email and password are required" }
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters" }
    }

    // In this client-side demo we simply accept any credentials and assign a friendly display name.
    // If the email was previously used to signup we could enhance by looking up stored profile.
    const friendlyName = "Administrator"
    const user: AdminUser = {
  id: Math.random().toString(36).slice(2, 11),
      email,
      name: friendlyName,
    }

    localStorage.setItem(this.storageKey, JSON.stringify(user))

    return { success: true }
  }

  async signup(email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> {
    await new Promise((resolve) => setTimeout(resolve, 500))

    if (!email || !password || !name) {
      return { success: false, error: "All fields are required" }
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters" }
    }

    const user: AdminUser = {
  id: Math.random().toString(36).slice(2, 11),
      email,
      name,
    }

    localStorage.setItem(this.storageKey, JSON.stringify(user))

    return { success: true }
  }

  logout(): void {
    localStorage.removeItem(this.storageKey)
  }
}

export const adminAuthService = new AdminAuthService()
