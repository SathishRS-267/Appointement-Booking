# Firebase Migration Guide

This guide explains how to migrate the Appointments app from localStorage to Firebase.

## Overview

The app is currently using localStorage for data persistence. All the data operations are isolated in `/lib/auth.ts` and the auth hook `/hooks/useAuth.ts`, making migration straightforward.

## Step 1: Install Firebase

```bash
npm install firebase
```

## Step 2: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Create a new project
3. Enable Authentication (Phone provider)
4. Create a Firestore Database
5. Get your Firebase config

## Step 3: Add Firebase Configuration

Create `/lib/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
```

## Step 4: Update `/lib/auth.ts`

Replace the current localStorage-based auth with Firebase Authentication:

```typescript
import { 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  PhoneAuthProvider,
  signInWithCredential 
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

// Send OTP
export const sendOTP = async (phone: string) => {
  try {
    const recaptcha = new RecaptchaVerifier('recaptcha-container', {
      size: 'invisible'
    }, auth)
    
    const confirmationResult = await signInWithPhoneNumber(auth, phone, recaptcha)
    
    // Store for verification
    window.confirmationResult = confirmationResult
    
    return { success: true }
  } catch (error) {
    console.error('Error sending OTP:', error)
    return { success: false, error: error.message }
  }
}

// Verify OTP
export const verifyOTP = async (phone: string, otp: string) => {
  try {
    const confirmationResult = window.confirmationResult
    const result = await confirmationResult.confirm(otp)
    
    // Check if user exists in Firestore
    const userDoc = await getDoc(doc(db, 'users', result.user.uid))
    
    if (userDoc.exists()) {
      return { 
        success: true, 
        user: { id: result.user.uid, ...userDoc.data() } as User 
      }
    }
    
    return { success: true, needsRegistration: true }
  } catch (error) {
    console.error('Error verifying OTP:', error)
    return { success: false, error: error.message }
  }
}

// Create user profile
export const createUserProfile = async (userData: {
  phone: string
  name: string
  email?: string
}) => {
  try {
    const user = auth.currentUser
    if (!user) throw new Error('No authenticated user')
    
    const newUser: User = {
      id: user.uid,
      phone: userData.phone,
      name: userData.name,
      email: userData.email,
      is_clinic_staff: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    await setDoc(doc(db, 'users', user.uid), newUser)
    
    return { success: true, user: newUser }
  } catch (error) {
    console.error('Error creating user:', error)
    return { success: false, error: error.message }
  }
}

// Get current user
export const getCurrentUser = async () => {
  try {
    const user = auth.currentUser
    if (!user) return { success: true, user: null }
    
    const userDoc = await getDoc(doc(db, 'users', user.uid))
    if (!userDoc.exists()) return { success: true, user: null }
    
    return { 
      success: true, 
      user: { id: user.uid, ...userDoc.data() } as User 
    }
  } catch (error) {
    console.error('Error getting current user:', error)
    return { success: true, user: null }
  }
}

// Sign out
export const signOut = async () => {
  try {
    await auth.signOut()
    return { success: true }
  } catch (error) {
    console.error('Error signing out:', error)
    return { success: false }
  }
}
```

## Step 5: Update `/hooks/useAuth.ts`

```typescript
import { useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { getCurrentUser, signOut as authSignOut } from '../lib/auth'
import type { User } from '../lib/auth'

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const result = await getCurrentUser()
        if (result.success && result.user) {
          setUser(result.user)
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const logout = async () => {
    await authSignOut()
    setUser(null)
  }

  return {
    user,
    loading,
    logout,
    isAuthenticated: !!user
  }
}
```

## Step 6: Add Recaptcha Container

In `/components/AuthPage.tsx`, add a div for the reCAPTCHA:

```tsx
<div id="recaptcha-container"></div>
```

## Step 7: Firestore Data Structure

### Collections

#### `users`
```
users/
  {userId}/
    - id: string
    - phone: string
    - name: string
    - email?: string
    - is_clinic_staff: boolean
    - created_at: timestamp
    - updated_at: timestamp
```

#### `appointments`
```
appointments/
  {appointmentId}/
    - user_id: string
    - clinic_id: string
    - doctor_id: string
    - date: string
    - time?: string
    - token_number: string
    - status: string
    - patient_name: string
    - patient_age: number
    - patient_phone: string
    - reason?: string
    - created_at: timestamp
```

#### `clinics`
```
clinics/
  {clinicId}/
    - name: string
    - specialty: string
    - address: string
    - phone: string
    - latitude: number
    - longitude: number
    - booking_type: 'token_only' | 'time_token'
    - is_setup: boolean
    - created_at: timestamp
```

## Step 8: Security Rules

Add these Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Appointments
    match /appointments/{appointmentId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.resource.data.user_id == request.auth.uid;
    }
    
    // Clinics are readable by all authenticated users
    match /clinics/{clinicId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.is_clinic_staff == true;
    }
  }
}
```

## Step 9: Testing

1. Test phone authentication
2. Verify user creation in Firestore
3. Test data persistence
4. Verify auth state persistence

## Additional Considerations

- **Rate Limiting**: Firebase has rate limits on phone auth
- **Costs**: Monitor Firebase usage to stay within free tier
- **Real-time Updates**: Consider using Firestore real-time listeners for live data
- **Offline Support**: Enable Firestore offline persistence
- **Analytics**: Add Firebase Analytics
- **Push Notifications**: Use Firebase Cloud Messaging

## Migration Checklist

- [ ] Create Firebase project
- [ ] Install Firebase SDK
- [ ] Add Firebase config
- [ ] Update auth.ts
- [ ] Update useAuth.ts hook
- [ ] Add recaptcha container
- [ ] Set up Firestore collections
- [ ] Add security rules
- [ ] Test authentication flow
- [ ] Migrate existing localStorage data (if needed)
- [ ] Remove localStorage dependencies
- [ ] Test all features
- [ ] Deploy

## Support

For Firebase documentation:
- Authentication: https://firebase.google.com/docs/auth
- Firestore: https://firebase.google.com/docs/firestore
- React Integration: https://firebase.google.com/docs/web/setup
