import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AuthPage from './components/AuthPage'
import UserDashboard from './components/UserDashboard'
import ClinicDashboard from './components/ClinicDashboard'
import ClinicSetup from './components/ClinicSetup'
import ErrorBoundary from './components/ErrorBoundary'
import CrashGuard from './components/CrashGuard'
import { useAuth } from './hooks/useAuth'

// Keep the existing interfaces for compatibility
interface User {
  id: string
  phone: string
  role: 'user' | 'clinic'
  name: string
  age?: number
  email?: string
  clinicId?: string
  isHandler?: boolean
  handlerName?: string
  isAdmin?: boolean
}

interface Patient {
  id: string
  tokenNumber: string
  patientName: string
  patientAge: number
  patientPhone: string
  reason?: string
  bookingTime: string
  doctorId: string
  clinicId: string
  date: string
  status: 'waiting' | 'arrived' | 'with_doctor' | 'completed' | 'missed' | 'no_show'
  arrivalTime?: string
  consultationStartTime?: string
  consultationEndTime?: string
  queuePosition: number
}

interface Doctor {
  id: string
  name: string
  specialty: string
  experience: string
  available: boolean
  clinicId: string
  clinicName: string
  clinicAddress: string
  status: 'not_arrived' | 'available' | 'with_patient' | 'break'
  timings: {
    startTime: string
    endTime: string
    days: string[]
  }
  bookingType: 'token_only' | 'time_token'
  maxTokensPerDay: number
  consultationDurationMinutes: number
  currentToken: string
  nextToken: string
  totalPatientsToday: number
  completedToday: number
}

interface TimeSlot {
  id: string
  time?: string
  available: boolean
  tokenNumber?: string
  approxWaitTime?: string
}

interface Clinic {
  id: string
  name: string
  specialty: string
  address: string
  phone: string
  distance: string
  image: string
  doctors: Doctor[]
  timeSlots: TimeSlot[]
  description: string
  latitude: number
  longitude: number
  bookingType: 'token_only' | 'time_token'
  isSetup: boolean
  handlers: Handler[]
}

interface Handler {
  id: string
  name: string
  phone: string
  clinicId: string
  canManageAllDoctors: boolean
}

interface ActivityLog {
  id: string
  timestamp: string
  handlerName: string
  handlerId: string
  action: 'patient_status_change' | 'doctor_status_change' | 'handler_login' | 'handler_logout'
  targetType: 'patient' | 'doctor' | 'system'
  targetName: string
  targetId: string
  details: string
  oldValue?: string
  newValue?: string
  clinicId: string
}

interface Appointment {
  id: string
  clinicName: string
  clinicId: string
  doctorName: string
  doctorId: string
  date: string
  time?: string
  tokenNumber: string
  status: 'upcoming' | 'completed' | 'cancelled'
  reason?: string
  currentToken: string
  patientName: string
  patientAge: number
  doctorStatus: 'not_arrived' | 'available' | 'with_patient'
  queuePosition: number
  patientPhone: string
}

interface RecentVisit {
  clinicId: string
  clinicName: string
  address: string
  lastVisit: string
  totalVisits: number
}

export type {
  User,
  Doctor,
  Patient,
  TimeSlot,
  Clinic,
  Appointment,
  RecentVisit,
  Handler,
  ActivityLog
}

// Static dummy data
const DUMMY_CLINICS: Clinic[] = [
  {
    id: '1',
    name: 'City General Hospital',
    specialty: 'General Medicine',
    address: '123 Main Street, Downtown',
    phone: '98765 43210',
    distance: '0.5 km',
    image: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=400',
    description: 'Leading multi-specialty hospital with state-of-the-art facilities and experienced medical professionals.',
    latitude: 40.7128,
    longitude: -74.0060,
    bookingType: 'time_token',
    isSetup: true,
    handlers: [
      { id: 'h1', name: 'Alice Smith', phone: '99900 00001', clinicId: '1', canManageAllDoctors: true },
      { id: 'h3', name: 'Sarah Wilson', phone: '99900 00004', clinicId: '1', canManageAllDoctors: false }
    ],
    doctors: [
      { 
        id: '1', 
        name: 'Dr. Sarah Johnson', 
        specialty: 'General Physician', 
        experience: '10 years', 
        available: true, 
        clinicId: '1', 
        clinicName: 'City General Hospital', 
        clinicAddress: '123 Main Street, Downtown', 
        status: 'available',
        timings: {
          startTime: '09:00',
          endTime: '21:00',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
        },
        bookingType: 'time_token',
        maxTokensPerDay: 20,
        consultationDurationMinutes: 15,
        currentToken: 'S03',
        nextToken: 'S06',
        totalPatientsToday: 5,
        completedToday: 2
      },
      { 
        id: '2', 
        name: 'Dr. Michael Chen', 
        specialty: 'General Physician', 
        experience: '8 years', 
        available: true, 
        clinicId: '1', 
        clinicName: 'City General Hospital', 
        clinicAddress: '123 Main Street, Downtown', 
        status: 'available',
        timings: {
          startTime: '06:00',
          endTime: '09:00',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        },
        bookingType: 'time_token',
        maxTokensPerDay: 15,
        consultationDurationMinutes: 15,
        currentToken: 'M02',
        nextToken: 'M04',
        totalPatientsToday: 3,
        completedToday: 1
      },
      { 
        id: '3', 
        name: 'Dr. Priya Sharma', 
        specialty: 'General Physician', 
        experience: '15 years', 
        available: true, 
        clinicId: '1', 
        clinicName: 'City General Hospital', 
        clinicAddress: '123 Main Street, Downtown', 
        status: 'not_arrived',
        timings: {
          startTime: '20:00',
          endTime: '23:00',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        },
        bookingType: 'time_token',
        maxTokensPerDay: 10,
        consultationDurationMinutes: 20,
        currentToken: 'P01',
        nextToken: 'P02',
        totalPatientsToday: 0,
        completedToday: 0
      }
    ],
    timeSlots: [
      { id: '1', time: '09:00 AM', available: true, tokenNumber: 'A12', approxWaitTime: '15 mins' },
      { id: '2', time: '10:30 AM', available: true, tokenNumber: 'A13', approxWaitTime: '25 mins' },
      { id: '3', time: '11:00 AM', available: false },
      { id: '4', time: '02:00 PM', available: true, tokenNumber: 'A14', approxWaitTime: '10 mins' }
    ]
  },
  {
    id: '2',
    name: 'Heart Care Center',
    specialty: 'Cardiology',
    address: '456 Oak Avenue, Medical District',
    phone: '98765 43211',
    distance: '1.2 km',
    image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400',
    description: 'Specialized cardiac care center with advanced diagnostic and treatment facilities.',
    latitude: 40.7589,
    longitude: -73.9851,
    bookingType: 'token_only',
    isSetup: true,
    handlers: [
      { id: 'h2', name: 'Bob Johnson', phone: '99900 00002', clinicId: '2', canManageAllDoctors: true },
      { id: 'h4', name: 'Mike Chen', phone: '99900 00005', clinicId: '2', canManageAllDoctors: false }
    ],
    doctors: [
      { 
        id: '3', 
        name: 'Dr. Emily Davis', 
        specialty: 'Cardiologist', 
        experience: '12 years', 
        available: true, 
        clinicId: '2', 
        clinicName: 'Heart Care Center', 
        clinicAddress: '456 Oak Avenue, Medical District', 
        status: 'available',
        timings: {
          startTime: '10:00',
          endTime: '18:00',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        },
        bookingType: 'token_only',
        maxTokensPerDay: 30,
        consultationDurationMinutes: 25,
        currentToken: 'H04',
        nextToken: 'H06',
        totalPatientsToday: 8,
        completedToday: 3
      }
    ],
    timeSlots: []
  },
  {
    id: '3',
    name: 'Wellness Clinic',
    specialty: 'General Medicine',
    address: '789 Health Street, Medical Plaza',
    phone: '99900 00003',
    distance: '2.1 km',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400',
    description: 'New clinic requiring initial setup and configuration.',
    latitude: 40.7831,
    longitude: -73.9712,
    bookingType: 'time_token',
    isSetup: false,
    handlers: [
      { id: 'h5', name: 'Dr. Jennifer Adams', phone: '99900 00003', clinicId: '3', canManageAllDoctors: true }
    ],
    doctors: [],
    timeSlots: []
  }
]

const DUMMY_APPOINTMENTS: Appointment[] = [
  {
    id: '1',
    clinicName: 'Heart Care Center',
    clinicId: '2',
    doctorName: 'Dr. Emily Davis',
    doctorId: '3',
    date: new Date().toISOString().split('T')[0],
    tokenNumber: 'H06',
    status: 'upcoming',
    reason: 'Regular checkup',
    currentToken: 'A001',
    patientName: 'John Doe',
    patientAge: 28,
    doctorStatus: 'not_arrived',
    queuePosition: 2,
    patientPhone: '98765 43210'
  }
]

const DUMMY_RECENT_VISITS: RecentVisit[] = [
  {
    clinicId: '1',
    clinicName: 'City General Hospital',
    address: '123 Main Street, Downtown',
    lastVisit: '2024-01-15',
    totalVisits: 3
  }
]

// Test patients for handler testing
const DUMMY_PATIENTS: Patient[] = [
  {
    id: 'p1',
    tokenNumber: 'S01',
    patientName: 'Rajesh Kumar',
    patientAge: 45,
    patientPhone: '98765 11111',
    reason: 'Fever and cough',
    bookingTime: '09:15 AM',
    doctorId: '1',
    clinicId: '1',
    date: new Date().toISOString().split('T')[0],
    status: 'waiting',
    queuePosition: 1
  },
  {
    id: 'p2',
    tokenNumber: 'S02',
    patientName: 'Priya Sharma',
    patientAge: 32,
    patientPhone: '98765 22222',
    reason: 'General checkup',
    bookingTime: '09:30 AM',
    doctorId: '1',
    clinicId: '1',
    date: new Date().toISOString().split('T')[0],
    status: 'waiting',
    queuePosition: 2
  },
  {
    id: 'p3',
    tokenNumber: 'S03',
    patientName: 'Amit Patel',
    patientAge: 28,
    patientPhone: '98765 33333',
    reason: 'Back pain',
    bookingTime: '09:45 AM',
    doctorId: '1',
    clinicId: '1',
    date: new Date().toISOString().split('T')[0],
    status: 'arrived',
    arrivalTime: '09:40 AM',
    queuePosition: 3
  },
  {
    id: 'p4',
    tokenNumber: 'S04',
    patientName: 'Sneha Reddy',
    patientAge: 25,
    patientPhone: '98765 44444',
    reason: 'Headache',
    bookingTime: '10:00 AM',
    doctorId: '1',
    clinicId: '1',
    date: new Date().toISOString().split('T')[0],
    status: 'waiting',
    queuePosition: 4
  },
  {
    id: 'p5',
    tokenNumber: 'S05',
    patientName: 'Vikram Singh',
    patientAge: 52,
    patientPhone: '98765 55555',
    reason: 'Diabetes followup',
    bookingTime: '10:15 AM',
    doctorId: '1',
    clinicId: '1',
    date: new Date().toISOString().split('T')[0],
    status: 'waiting',
    queuePosition: 5
  },
  {
    id: 'p6',
    tokenNumber: 'H01',
    patientName: 'Anita Desai',
    patientAge: 58,
    patientPhone: '98765 66666',
    reason: 'Chest pain - urgent',
    bookingTime: '10:30 AM',
    doctorId: '3',
    clinicId: '2',
    date: new Date().toISOString().split('T')[0],
    status: 'waiting',
    queuePosition: 1
  },
  {
    id: 'p7',
    tokenNumber: 'H02',
    patientName: 'Suresh Iyer',
    patientAge: 65,
    patientPhone: '98765 77777',
    reason: 'Blood pressure check',
    bookingTime: '10:45 AM',
    doctorId: '3',
    clinicId: '2',
    date: new Date().toISOString().split('T')[0],
    status: 'arrived',
    arrivalTime: '10:40 AM',
    queuePosition: 2
  },
  {
    id: 'p8',
    tokenNumber: 'H03',
    patientName: 'Meera Nair',
    patientAge: 42,
    patientPhone: '98765 88888',
    reason: 'ECG test',
    bookingTime: '11:00 AM',
    doctorId: '3',
    clinicId: '2',
    date: new Date().toISOString().split('T')[0],
    status: 'waiting',
    queuePosition: 3
  },
  {
    id: 'p9',
    tokenNumber: 'H04',
    patientName: 'Karthik Menon',
    patientAge: 48,
    patientPhone: '98765 99999',
    reason: 'Heart checkup',
    bookingTime: '11:15 AM',
    doctorId: '3',
    clinicId: '2',
    date: new Date().toISOString().split('T')[0],
    status: 'with_doctor',
    arrivalTime: '11:10 AM',
    consultationStartTime: '11:15 AM',
    queuePosition: 4
  },
  {
    id: 'p10',
    tokenNumber: 'H05',
    patientName: 'Lakshmi Bhat',
    patientAge: 55,
    patientPhone: '98765 00000',
    reason: 'Cardiac consultation',
    bookingTime: '11:30 AM',
    doctorId: '3',
    clinicId: '2',
    date: new Date().toISOString().split('T')[0],
    status: 'waiting',
    queuePosition: 5
  }
]

// Main App Component
function AppContent() {
  const { user: authUser, loading: authLoading, logout: authLogout } = useAuth()
  
  // Simple state management
  const [user, setUser] = useState<User | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>(DUMMY_APPOINTMENTS)
  const [recentVisits, setRecentVisits] = useState<RecentVisit[]>(DUMMY_RECENT_VISITS)
  const [patients, setPatients] = useState<Patient[]>(DUMMY_PATIENTS)
  const [clinics, setClinics] = useState<Clinic[]>(DUMMY_CLINICS)
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])

  useEffect(() => {
    document.title = 'Appointments - Book Medical Appointments'
  }, [])

  // Convert auth user to app user
  useEffect(() => {
    if (authLoading) return
    
    if (authUser?.id && authUser?.phone && authUser?.name) {
      const appUser: User = {
        id: authUser.id,
        phone: authUser.phone,
        name: authUser.name,
        role: authUser.is_clinic_staff ? 'clinic' : 'user',
        clinicId: authUser.is_clinic_staff ? '1' : undefined,
        isHandler: authUser.is_clinic_staff,
        handlerName: authUser.is_clinic_staff ? authUser.name : undefined,
        isAdmin: authUser.is_clinic_staff
      }
      setUser(appUser)
      console.log('✅ User logged in:', appUser.name)
    } else {
      setUser(null)
    }
  }, [authUser, authLoading])

  // Stable callbacks
  const handleLogin = useCallback((userData: User) => {
    if (userData?.id && userData?.phone) {
      setUser(userData)
    }
  }, [])

  const handleLogout = useCallback(async () => {
    await authLogout()
    setUser(null)
    setAppointments(DUMMY_APPOINTMENTS)
    setRecentVisits(DUMMY_RECENT_VISITS)
  }, [authLogout])

  const updateAppointments = useCallback((newAppointments: Appointment[]) => {
    setAppointments(newAppointments)
  }, [])

  const updateRecentVisits = useCallback((newVisits: RecentVisit[]) => {
    setRecentVisits(newVisits)
  }, [])

  const updatePatients = useCallback((newPatients: Patient[]) => {
    setPatients(newPatients)
  }, [])

  const updateClinic = useCallback((updatedClinic: Clinic) => {
    setClinics(prev => prev.map(clinic => 
      clinic.id === updatedClinic.id ? updatedClinic : clinic
    ))
  }, [])

  const addHandler = useCallback((clinicId: string, handler: Handler) => {
    setClinics(prev => prev.map(clinic => 
      clinic.id === clinicId 
        ? { ...clinic, handlers: [...clinic.handlers, handler] }
        : clinic
    ))
  }, [])

  const addActivityLog = useCallback((log: ActivityLog) => {
    setActivityLogs(prev => [log, ...prev])
  }, [])

  // Memoized phone arrays
  const handlerPhones = useMemo(() => 
    clinics.flatMap(clinic => clinic.handlers.map(handler => handler.phone))
  , [clinics])
  
  const clinicMainPhones = useMemo(() => 
    clinics.map(clinic => clinic.phone)
  , [clinics])

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Auth page
  if (!user) {
    return (
      <AuthPage 
        onLogin={handleLogin}
        handlerPhones={handlerPhones}
        clinicMainPhones={clinicMainPhones}
        clinics={clinics}
      />
    )
  }

  // Clinic dashboard
  if (user.role === 'clinic') {
    const userClinic = clinics.find(c => c.id === user.clinicId)
    
    if (userClinic && !userClinic.isSetup && user.isAdmin) {
      return (
        <ClinicSetup
          user={user}
          clinic={userClinic}
          onSetupComplete={updateClinic}
          onLogout={handleLogout}
          onAddHandler={(handler) => addHandler(user.clinicId!, handler)}
        />
      )
    }

    return (
      <ClinicDashboard
        user={user}
        appointments={appointments}
        patients={patients}
        clinics={clinics}
        activityLogs={activityLogs}
        onLogout={handleLogout}
        onUpdateAppointments={updateAppointments}
        onUpdatePatients={updatePatients}
        onUpdateClinic={updateClinic}
        onAddHandler={(handler) => addHandler(user.clinicId!, handler)}
        onAddActivityLog={addActivityLog}
      />
    )
  }

  // User dashboard
  return (
    <UserDashboard
      user={user}
      appointments={appointments}
      recentVisits={recentVisits}
      dummyClinics={clinics}
      onLogout={handleLogout}
      onUpdateAppointments={updateAppointments}
      onUpdateRecentVisits={updateRecentVisits}
    />
  )
}

// Main App wrapper
export default function App() {
  return (
    <CrashGuard>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </CrashGuard>
  )
}
