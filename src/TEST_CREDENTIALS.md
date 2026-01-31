# Test Credentials Reference

Quick reference for testing the Appointments app.

## 🔐 Universal OTP Code

```
123456
```

Use this code for ALL phone numbers.

---

## 👤 Patient Accounts

### Regular Patient (Has History)
```
Phone: 98765 43210
OTP:   123456
Name:  Will be prompted if new user
```

**Features to test:**
- Ongoing appointments dashboard
- Recently visited clinics
- Book new appointments
- View appointment history
- Receive notifications

---

## 🏥 Clinic Admin Accounts

### City General Hospital (Admin)
```
Phone: 99900 00001
OTP:   123456
Name:  Alice Smith
Type:  Clinic Admin (Full Access)
```

**Features:**
- Manage all doctors
- View patient queue
- Add clinic staff
- View activity logs
- Time-based booking clinic

---

### Heart Care Center (Admin)
```
Phone: 99900 00002
OTP:   123456
Name:  Bob Johnson
Type:  Clinic Admin (Full Access)
```

**Features:**
- Manage all doctors
- Token-based queue management
- Add clinic staff
- Cardiology specialty workflow

---

### Wellness Clinic (New Setup)
```
Phone: 99900 00003
OTP:   123456
Name:  Dr. Jennifer Adams
Type:  Clinic Admin (New)
```

**Features:**
- Clinic setup wizard
- Add first doctor
- Choose booking type
- Configure clinic details
- First-time admin experience

---

## 👥 Clinic Staff Accounts

### City General Hospital - Senior Staff
```
Phone: 99900 00004
OTP:   123456
Name:  Sarah Wilson
Type:  Clinic Staff (Limited Access)
```

**Features:**
- Patient queue management
- Update patient status
- View doctor status
- Limited permissions

---

### Heart Care Center - Assistant Staff
```
Phone: 99900 00005
OTP:   123456
Name:  Mike Chen
Type:  Clinic Staff (Limited Access)
```

**Features:**
- Queue assistance
- Patient check-in
- Status tracking
- Report viewing

---

## 🧪 Testing Scenarios

### Scenario 1: First-Time Patient
1. Use any new phone number (e.g., `98765 11111`)
2. OTP: `123456`
3. Register with your name
4. See first-time user experience with search

### Scenario 2: Returning Patient
1. Phone: `98765 43210`
2. OTP: `123456`
3. See dashboard with ongoing appointments
4. View recently visited clinics

### Scenario 3: Clinic Admin - Established
1. Phone: `99900 00001` or `99900 00002`
2. OTP: `123456`
3. Access full clinic dashboard
4. Manage queue and doctors

### Scenario 4: Clinic Admin - New Setup
1. Phone: `99900 00003`
2. OTP: `123456`
3. Go through clinic setup wizard
4. Add doctors and configure clinic

### Scenario 5: Clinic Staff
1. Phone: `99900 00004` or `99900 00005`
2. OTP: `123456`
3. Access staff dashboard
4. Manage patients with limited permissions

---

## 📋 Quick Copy-Paste

**Patient:**
```
98765 43210
123456
```

**Admin (City General):**
```
99900 00001
123456
```

**Admin (Heart Care):**
```
99900 00002
123456
```

**Admin (New Clinic):**
```
99900 00003
123456
```

**Staff (Sarah):**
```
99900 00004
123456
```

**Staff (Mike):**
```
99900 00005
123456
```

---

## 💡 Tips

- **Multiple Sessions**: Open multiple browser tabs with different accounts to test real-time features
- **Clear Data**: Use `localStorage.clear()` in console to reset all data
- **Incognito Mode**: Test fresh user experience without clearing your main session
- **Different Booking Types**: 
  - City General Hospital → Time-based booking
  - Heart Care Center → Token-based booking
- **Console Logs**: Check browser console for helpful debug messages

---

## 🎯 Feature Matrix

| Feature | Patient | Admin | Staff |
|---------|---------|-------|-------|
| Book Appointments | ✅ | ❌ | ❌ |
| View Queue | ❌ | ✅ | ✅ |
| Manage Doctors | ❌ | ✅ | ❌ |
| Update Patient Status | ❌ | ✅ | ✅ |
| Add Staff | ❌ | ✅ | ❌ |
| View Activity Logs | ❌ | ✅ | ✅ |
| Clinic Setup | ❌ | ✅ | ❌ |
| Search Clinics | ✅ | ❌ | ❌ |
| View History | ✅ | ❌ | ❌ |

---

## 🔄 Reset Instructions

**Clear all data:**
```javascript
// In browser console
localStorage.clear()
location.reload()
```

**Clear specific user:**
```javascript
// In browser console
localStorage.removeItem('appointments-current-user')
location.reload()
```

**View current user:**
```javascript
// In browser console
JSON.parse(localStorage.getItem('appointments-current-user'))
```

**View all users:**
```javascript
// In browser console
JSON.parse(localStorage.getItem('appointments-users'))
```

---

## 📱 Mobile Testing

Test on different screen sizes:
- Mobile (375px - iPhone)
- Tablet (768px - iPad)
- Desktop (1024px+)

The app is mobile-first with responsive design.

---

**Need more help?** See `QUICK_START.md` or `README.md`
