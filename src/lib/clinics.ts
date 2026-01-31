import { db } from './firebase'
import { collection, addDoc, doc, setDoc, getDoc, getDocs } from 'firebase/firestore'

export interface ClinicDoc {
  id?: string
  name: string
  specialty: string
  address: string
  phone: string
  latitude: number
  longitude: number
  booking_type: 'token_only' | 'time_token'
  is_setup: boolean
  created_at: string
}

export const createClinic = async (data: Omit<ClinicDoc, 'id' | 'created_at'>) => {
  const payload: ClinicDoc = {
    ...data,
    created_at: new Date().toISOString(),
  }
  const ref = await addDoc(collection(db, 'clinics'), payload)
  return { id: ref.id, ...payload }
}

export const getClinic = async (id: string) => {
  const snap = await getDoc(doc(db, 'clinics', id))
  return snap.exists() ? ({ id: snap.id, ...(snap.data() as any) } as ClinicDoc) : null
}

export const getClinics = async () => {
  const snaps = await getDocs(collection(db, 'clinics'))
  return snaps.docs.map(d => ({ id: d.id, ...(d.data() as any) } as ClinicDoc))
}

export const updateClinic = async (id: string, data: Partial<ClinicDoc>) => {
  await setDoc(doc(db, 'clinics', id), data, { merge: true } as any)
}
