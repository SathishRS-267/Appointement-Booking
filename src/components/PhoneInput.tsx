import React, { useRef } from 'react'

interface PhoneInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  className?: string
}

export default function PhoneInput({ 
  value, 
  onChange, 
  placeholder = "94451 84460", 
  required = false,
  className = ""
}: PhoneInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value
    const cursorPosition = e.target.selectionStart || 0
    
    // Allow completely empty input
    if (input === '') {
      onChange('')
      return
    }
    
    // Get digits from previous and current values
    const currentDigits = input.replace(/\D/g, '')
    
    // Find cursor position in terms of digits (not including spaces)
    let digitCursorPos = 0
    for (let i = 0; i < cursorPosition && i < input.length; i++) {
      if (/\d/.test(input[i])) {
        digitCursorPos++
      }
    }
    
    // Limit to 10 digits max (for Indian mobile numbers)
    const limitedDigits = currentDigits.slice(0, 10)
    
    // Format as XXXXX XXXXX for better readability
    let formattedPhone = ''
    if (limitedDigits.length === 0) {
      formattedPhone = ''
    } else if (limitedDigits.length <= 5) {
      formattedPhone = limitedDigits
    } else {
      formattedPhone = `${limitedDigits.slice(0, 5)} ${limitedDigits.slice(5)}`
    }
    
    onChange(formattedPhone)
    
    // Calculate new cursor position after formatting
    setTimeout(() => {
      if (!inputRef.current) return
      
      let newCursorPosition = 0
      let digitCount = 0
      
      // Map digit position back to character position in formatted string
      for (let i = 0; i < formattedPhone.length; i++) {
        if (/\d/.test(formattedPhone[i])) {
          if (digitCount >= digitCursorPos) {
            newCursorPosition = i
            break
          }
          digitCount++
        }
        if (digitCount < digitCursorPos) {
          newCursorPosition = i + 1
        }
      }
      
      // If we're at the end, put cursor at the end
      if (digitCursorPos >= limitedDigits.length) {
        newCursorPosition = formattedPhone.length
      }
      
      inputRef.current.setSelectionRange(newCursorPosition, newCursorPosition)
    }, 0)
  }

  return (
    <input
      ref={inputRef}
      type="tel"
      value={value}
      onChange={handleChange}
      className={className}
      placeholder={placeholder}
      required={required}
      inputMode="numeric"
    />
  )
}