import React, { useState, useEffect } from 'react'
import { Phone, ArrowRight, Loader2, AlertCircle, Clock } from 'lucide-react'
import { sendOTP, verifyOTP, createUserProfile } from '../lib/auth'
import { Checkbox } from './ui/checkbox'
import AdBanner from './AdBanner'
import type { User, Clinic } from '../App'

interface AuthPageProps {
  onLogin: (user: User) => void
  handlerPhones: string[]
  clinicMainPhones: string[]
  clinics: Clinic[]
}

export default function AuthPage({ onLogin, handlerPhones, clinicMainPhones, clinics }: AuthPageProps) {
  const [step, setStep] = useState<'phone' | 'otp' | 'register'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(true)
  const [resendTimer, setResendTimer] = useState(30)
  const [canResend, setCanResend] = useState(false)

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value
    const digitsOnly = input.replace(/\D/g, '').slice(0, 10)
    
    let formatted = ''
    if (digitsOnly.length <= 5) {
      formatted = digitsOnly
    } else {
      formatted = `${digitsOnly.slice(0, 5)} ${digitsOnly.slice(5)}`
    }
    
    setPhone(formatted)
  }

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone.trim()) return

    setLoading(true)
    setError('')

    try {
      const result = await sendOTP(phone)
      if (result.success) {
        setStep('otp')
        // Reset timer when OTP is sent
        setResendTimer(30)
        setCanResend(false)
      } else {
        setError(result.error || 'Failed to send OTP')
      }
    } catch (err) {
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (!canResend || loading) return
    
    setLoading(true)
    setError('')
    
    try {
      const result = await sendOTP(phone)
      if (result.success) {
        setResendTimer(30)
        setCanResend(false)
        setOtp('')
      } else {
        setError(result.error || 'Failed to resend OTP')
      }
    } catch (err) {
      setError('Failed to resend OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Timer effect for OTP resend
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (step === 'otp' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [step, resendTimer])

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp.trim()) return

    setLoading(true)
    setError('')

    try {
      const result = await verifyOTP(phone, otp)
      
      if (result.success) {
        if (result.needsRegistration) {
          setStep('register')
        } else if (result.user) {
          // Convert to app user format
          const isClinic = handlerPhones.includes(phone) || clinicMainPhones.includes(phone)
          const clinic = clinics.find(c => c.phone === phone || c.handlers.some(h => h.phone === phone))
          const handler = clinic?.handlers.find(h => h.phone === phone)

          const appUser: User = {
            id: result.user.id,
            phone: result.user.phone,
            name: result.user.name,
            role: isClinic ? 'clinic' : 'user',
            clinicId: clinic?.id,
            isHandler: !!handler,
            handlerName: handler?.name,
            isAdmin: clinic?.phone === phone
          }
          
          onLogin(appUser)
        }
      } else {
        setError(result.error || 'Invalid OTP. Please try again.')
      }
    } catch (err) {
      setError('Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !age.trim()) return

    setLoading(true)
    setError('')

    try {
      const result = await createUserProfile({
        phone,
        name: name.trim(),
        email: email.trim() || undefined
      })

      if (result.success && result.user) {
        const isClinic = handlerPhones.includes(phone) || clinicMainPhones.includes(phone)
        const clinic = clinics.find(c => c.phone === phone || c.handlers.some(h => h.phone === phone))
        const handler = clinic?.handlers.find(h => h.phone === phone)

        const appUser: User = {
          id: result.user.id,
          phone: result.user.phone,
          name: result.user.name,
          role: isClinic ? 'clinic' : 'user',
          age: parseInt(age),
          email: email.trim() || undefined,
          clinicId: clinic?.id,
          isHandler: !!handler,
          handlerName: handler?.name,
          isAdmin: clinic?.phone === phone
        }
        
        onLogin(appUser)
      } else {
        setError(result.error || 'Failed to create account. Please try again.')
      }
    } catch (err) {
      setError('Failed to create account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="bg-white rounded-3xl shadow-2xl border border-border p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-[rgb(11,18,95)] mb-2">BOOK APPOINTMENTS</h1>
            <p className="text-muted-foreground">
              {step === 'phone' && 'Book medical appointments with ease'}
              {step === 'otp' && 'Enter the verification code'}
              {step === 'register' && 'Complete your profile to continue'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {step === 'phone' && (
            <form onSubmit={handlePhoneSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="98765 43210"
                    className="w-full pl-12 pr-4 py-4 border-2 border-input bg-input-background rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !phone.trim() || !termsAccepted}
                className="w-full bg-primary text-primary-foreground py-4 px-6 rounded-xl hover:bg-primary/90 transition-colors font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Send Code
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              <div className="flex items-start space-x-2">
                <Checkbox 
                  id="terms" 
                  checked={termsAccepted} 
                  onCheckedChange={setTermsAccepted}
                  className="mt-1 !w-[14px] !h-[14px] shrink-0"
                />
                <label htmlFor="terms" className="text-xs text-muted-foreground leading-4 cursor-pointer">
                  I agree to the{' '}
                  <span className="text-primary hover:underline">Terms of Service</span>
                  {' '}and{' '}
                  <span className="text-primary hover:underline">Privacy Policy</span>
                </label>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Verification Code
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full py-4 px-4 border-2 border-input bg-input-background rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all text-2xl font-mono tracking-widest"
                  maxLength={6}
                  required
                />
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Code sent to {phone}
                </p>
              </div>

              {/* Timer and Resend Button */}
              <div className="flex items-center justify-center gap-2">
                {!canResend ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">
                      Resend code in <span className="font-semibold text-foreground">{resendTimer}s</span>
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={loading}
                    className="text-sm text-primary hover:text-primary/80 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Sending...' : 'Resend Code'}
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-primary text-primary-foreground py-4 px-6 rounded-xl hover:bg-primary/90 transition-colors font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Verify Code
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStep('phone')}
                className="w-full text-muted-foreground hover:text-foreground transition-colors text-center"
              >
                Back to phone number
              </button>
            </form>
          )}

          {step === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full py-4 px-4 border-2 border-input bg-input-background rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Age *
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="25"
                  min="1"
                  max="120"
                  className="w-full py-4 px-4 border-2 border-input bg-input-background rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email ID (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full py-4 px-4 border-2 border-input bg-input-background rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !name.trim() || !age.trim()}
                className="w-full bg-primary text-primary-foreground py-4 px-6 rounded-xl hover:bg-primary/90 transition-colors font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Complete Registration
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStep('otp')}
                className="w-full text-muted-foreground hover:text-foreground transition-colors text-center"
              >
                Back to verification code
              </button>
            </form>
          )}
        </div>
        
        <AdBanner />
      </div>
    </div>
  )
}
