import { 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  signOut as firebaseSignOut
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from './firebase'

export interface User {
  id: string
  phone: string
  name: string
  email?: string
  is_clinic_staff: boolean
  created_at: string
  updated_at: string
}

declare global {
  interface Window {
    confirmationResult: any
  }
}

// Send OTP
export const sendOTP = async (phone: string) => {
  try {
    // Ensure a hidden container exists to host the invisible reCAPTCHA
    const containerId = 'recaptcha-container'
    let container = document.getElementById(containerId)
    if (!container) {
      container = document.createElement('div')
      container.id = containerId
      container.style.display = 'none'
      document.body.appendChild(container)
    }

    // Reuse a singleton verifier if available to avoid multiple renders
    const existing: any = (window as any).recaptchaVerifier
    const verifier = existing ?? new RecaptchaVerifier(auth, containerId, { size: 'invisible' })
    ;(window as any).recaptchaVerifier = verifier

    const confirmationResult = await signInWithPhoneNumber(auth, `+91${phone.replace(/\D/g, '')}`, verifier)
    window.confirmationResult = confirmationResult
    return { success: true }
  } catch (error: any) {
    console.error('Error sending OTP:', error)
    return { success: false, error: error?.message || 'Failed to send OTP' }
  }
}

// Verify OTP
export const verifyOTP = async (phone: string, otp: string) => {
  try {
    const confirmationResult = window.confirmationResult
    const result = await confirmationResult.confirm(otp)

    const userDoc = await getDoc(doc(db, 'users', result.user.uid))

    if (userDoc.exists()) {
      return {
        success: true,
        user: { id: result.user.uid, ...(userDoc.data() as any) } as User,
      }
    }

    return { success: true, needsRegistration: true }
  } catch (error: any) {
    console.error('Error verifying OTP:', error)
    return { success: false, error: error?.message || 'Invalid OTP' }
  }
}

// Create user profile
export const createUserProfile = async (userData: {
  phone: string
  name: string
  email?: string
}) => {
  try {
    const current = auth.currentUser
    if (!current) throw new Error('No authenticated user')

    const baseUser = {
      id: current.uid,
      phone: userData.phone,
      name: userData.name,
      is_clinic_staff: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const newUser: User = userData.email
      ? { ...baseUser, email: userData.email }
      : (baseUser as User)

    await setDoc(doc(db, 'users', current.uid), newUser)
    return { success: true, user: newUser }
  } catch (error: any) {
    console.error('Error creating user:', error)
    return { success: false, error: error?.message || 'Failed to create user profile' }
  }
}

// Get current user
export const getCurrentUser = async () => {
  try {
    const current = auth.currentUser
    if (!current) return { success: true, user: null }

    const userDoc = await getDoc(doc(db, 'users', current.uid))
    if (!userDoc.exists()) return { success: true, user: null }

    return {
      success: true,
      user: { id: current.uid, ...(userDoc.data() as any) } as User,
    }
  } catch (error) {
    console.error('Error getting current user:', error)
    return { success: true, user: null }
  }
}

// Sign out
export const signOut = async () => {
  try {
    await firebaseSignOut(auth)
    return { success: true }
  } catch (error) {
    console.error('Error signing out:', error)
    return { success: false }
  }
}
