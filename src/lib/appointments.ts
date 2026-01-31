import { db } from './firebase'
import { collection, addDoc, doc, setDoc, getDoc, getDocs, query, where, Timestamp } from 'firebase/firestore'

export interface Appointment {
  id?: string
  user_id: string
  clinic_id: string
  doctor_id?: string
  date: string
  time?: string
  token_number: string
  status: string
  patient_name: string
  patient_age: number
  patient_phone: string
  reason?: string
  created_at: string
}

export const createAppointment = async (data: Omit<Appointment, 'id' | 'created_at'>) => {
  const payload: Appointment = {
    ...data,
    created_at: new Date().toISOString(),
  }

  const ref = await addDoc(collection(db, 'appointments'), payload)
  return { id: ref.id, ...payload }
}

export const getAppointment = async (id: string) => {
  const snap = await getDoc(doc(db, 'appointments', id))
  return snap.exists() ? ({ id: snap.id, ...(snap.data() as any) } as Appointment) : null
}

export const getUserAppointments = async (userId: string) => {
  const q = query(collection(db, 'appointments'), where('user_id', '==', userId))
  const snaps = await getDocs(q)
  return snaps.docs.map(d => ({ id: d.id, ...(d.data() as any) } as Appointment))
}

export const upsertAppointment = async (id: string, data: Partial<Appointment>) => {
  await setDoc(doc(db, 'appointments', id), data, { merge: true } as any)
}
