# Quick Start Guide

## 🚀 Running the App

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open in your browser at `http://localhost:5173` (or the port shown in terminal).

## 🧪 Testing the App

### Login Credentials

**OTP Code (for all users)**: `123456`

### Test as a Patient

1. Enter phone number: `98765 43210`
2. Click "Send Code"
3. Enter OTP: `123456`
4. You'll see the patient dashboard with:
   - Ongoing appointments
   - Recently visited clinics
   - Search for new clinics
   - Book appointments

### Test as Clinic Admin

1. Enter phone number: `99900 00001`
2. Enter OTP: `123456`
3. You'll see the clinic dashboard with:
   - Patient queue management
   - Doctor status tracking
   - Add clinic staff
   - Activity logs

### Test Clinic Setup Flow

1. Enter phone number: `99900 00003`
2. Enter OTP: `123456`
3. You'll see the clinic setup wizard for:
   - Adding doctors
   - Setting booking type (time-based or token-based)
   - Configuring clinic details
   - Adding staff members

## 📱 Features to Test

### Patient Features
- Search for clinics
- View clinic details
- Book appointments (time slots or tokens)
- View appointment status
- Receive notifications
- View profile

### Clinic Features
- Manage patient queue
- Update doctor status
- Progress tokens/appointments
- Add handlers/staff
- View activity logs
- Configure clinic settings

## 🎨 UI Elements

- **Primary Color**: #08548A (Deep Blue)
- **Mobile-first design** with responsive layout
- **Ad banners** throughout the app
- **Increased button heights** for better usability

## 💾 Data Storage

Currently using **localStorage** for all data:
- User profiles
- Appointments
- Clinic data
- Authentication state

Data persists between sessions but is local to your browser.

## 🔄 Migrating to Firebase

When ready to deploy with Firebase:
1. See `FIREBASE_MIGRATION_GUIDE.md`
2. Replace `/lib/auth.ts` with Firebase Auth
3. Replace localStorage with Firestore
4. Deploy to Firebase Hosting

## 🐛 Troubleshooting

### Can't log in
- Make sure you're using OTP code: `123456`
- Try a test phone number from the list above
- Clear localStorage: `localStorage.clear()` in browser console

### Data not persisting
- Check browser console for errors
- Ensure localStorage is enabled in your browser
- Try incognito mode to test with fresh data

### Styling issues
- Clear browser cache
- Check that Tailwind CSS is loading
- Verify `styles/globals.css` is imported

## 📚 Additional Resources

- **Full README**: See `README.md` for complete documentation
- **Firebase Migration**: See `FIREBASE_MIGRATION_GUIDE.md`
- **Component Structure**: Check `/components` directory

## 🎯 Next Steps

1. Test all user flows
2. Customize clinic data in `/App.tsx`
3. Add your own test users in `/lib/auth.ts`
4. Update colors in `/styles/globals.css`
5. Plan Firebase migration using the guide

## 💡 Tips

- Open multiple browser tabs to test real-time features
- Use different phone numbers to test different user types
- Check browser console for helpful debug messages
- The app logs all auth events with ✅ and 📱 emojis

---

**Ready to deploy?** Follow the Firebase Migration Guide to set up production backend!
