# Appointments - Medical Appointment Booking App

A mobile-first appointment booking application where users can book medical appointments and clinics can manage them.

## Features

### For Patients
- 📱 OTP-based authentication (test code: `123456`)
- 🔍 Live search for clinics
- 📅 Book appointments with time slots or token numbers
- 📊 View ongoing appointments and appointment history
- 🏥 See recently visited clinics
- 🔔 Real-time notifications

### For Clinics
- 👥 Manage patient queues
- 👨‍⚕️ Track doctor status and availability
- 🎫 Handle token-based or time-based bookings
- 📈 View activity logs
- 👥 Add clinic staff/handlers
- ⚙️ Initial clinic setup flow

## Tech Stack

- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Storage**: localStorage (ready for Firebase migration)
- **State Management**: React hooks

## Getting Started

### Installation

```bash
npm install
npm run dev
```

### Test Credentials

The app uses OTP authentication with a test code for development.

**OTP Code**: `123456`

#### Test Phone Numbers

**Patients:**
- `98765 43210` - Returning patient with history

**Clinic Staff:**
- `99900 00001` - Alice Smith (City General Hospital - Admin)
- `99900 00002` - Bob Johnson (Heart Care Center - Admin)  
- `99900 00003` - Dr. Jennifer Adams (Wellness Clinic - New Setup)
- `99900 00004` - Sarah Wilson (City General Hospital - Staff)
- `99900 00005` - Mike Chen (Heart Care Center - Staff)

### Color Scheme

- **Primary Color**: `#08548A` (Deep Blue)
- Mobile-first design with increased button heights
- Ad banners throughout for monetization

## Booking Types

The app supports two clinic booking types (each clinic uses only one):

1. **Time-based Booking**: Users select specific time slots
2. **Token-based Booking**: Users select a day and receive a token number with estimated wait time

## User Types

- **First-time users**: See ads and live search suggestions
- **Returning users**: See ongoing appointments and recently visited clinics
- **Clinic staff**: Identified automatically by phone number, access clinic dashboard

## Firebase Migration

The app currently uses localStorage for all data persistence. To migrate to Firebase:

1. Replace `/lib/auth.ts` with Firebase Authentication
2. Replace localStorage calls with Firestore Database
3. Update the auth hook in `/hooks/useAuth.ts`
4. Add Firebase configuration

The app structure is already set up to make this migration straightforward.

## Project Structure

```
/
├── App.tsx                 # Main app component
├── components/
│   ├── AuthPage.tsx       # Authentication flow
│   ├── UserDashboard.tsx  # Patient dashboard
│   ├── ClinicDashboard.tsx # Clinic management
│   ├── ClinicSetup.tsx    # Initial clinic setup
│   ├── SearchComponent.tsx # Clinic search
│   ├── ClinicDetailsPage.tsx # Clinic details & booking
│   └── ui/                # shadcn/ui components
├── lib/
│   └── auth.ts            # Authentication logic
├── hooks/
│   └── useAuth.ts         # Authentication hook
└── styles/
    └── globals.css        # Global styles & Tailwind config
```

## Development Notes

- All data is currently stored in localStorage
- Test users are pre-configured for easy testing
- OTP verification accepts `123456` for all phone numbers
- The app uses a three-tier user system: patients, clinic staff, and clinic admins

## License

MIT
