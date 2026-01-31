# Handler Testing Guide

This guide will help you test the handler functionality for managing doctors and patient queues.

## Quick Test Workflow

### Step 1: Login as a Handler

Use one of these handler accounts (OTP: `123456`):

**Admin Handlers** (can manage all doctors):
- **Alice Smith**: `99900 00001` - City General Hospital
- **Bob Johnson**: `99900 00002` - Heart Care Center

**Regular Handlers** (limited permissions):
- **Sarah Wilson**: `99900 00004` - City General Hospital
- **Mike Chen**: `99900 00005` - Heart Care Center

### Step 2: Select a Doctor

After logging in, you'll see the **Doctors List** view:

✅ **What to test:**
1. You should see all doctors from your clinic
2. Each doctor card shows:
   - Doctor name, specialty, and experience
   - **Total patients** today (blue box)
   - **Waiting patients** (orange box)
   - **Completed patients** (green box)
   - **Current token** (purple box)
3. Click on any doctor card to view their patient queue

### Step 3: Manage Patient Queue

After selecting a doctor, you'll see the **Patient Queue** view:

✅ **What to test:**

#### A. Doctor Status Management
1. At the top, you'll see doctor statistics and status
2. Click **"Change Status"** button to see status options:
   - 🔴 **Not Arrived** - Doctor hasn't arrived yet
   - 🟢 **Available** - Ready to see patients
   - 🔵 **With Patient** - Currently consulting
   - 🟠 **On Break** - Taking a break

**Test scenario:**
- Set doctor to "Not Arrived" - System will alert you that waiting patients will be notified
- Set to "Available" when doctor arrives
- Status changes are logged in Activity Logs (visible to admins)

#### B. Patient Status Progression

Each patient card shows:
- Token number (e.g., S03, H06)
- Patient name and age
- Booking and arrival times
- Current status badge

**Status Flow & Actions:**

1. **WAITING** → Patient booked but not arrived
   - ✅ **Mark Arrived** - Patient has arrived at clinic
   - ❌ **No Show** - Patient didn't show up

2. **ARRIVED** → Patient is at the clinic
   - ✅ **Start Consultation** - Send patient to doctor
   - ❌ **No Show** - Patient left before consultation

3. **WITH DOCTOR** → Patient is with doctor
   - ✅ **Complete** - Consultation finished

4. **COMPLETED** → Done (no further actions)

5. **NO SHOW/MISSED** → Final states (no further actions)

### Step 4: Test Typical Workflow

**Morning workflow:**
1. Login as handler (e.g., Alice Smith: `99900 00001`)
2. Select a doctor (e.g., Dr. Sarah Johnson)
3. Check if doctor has arrived:
   - If yes → Set status to "Available"
   - If no → Set status to "Not Arrived" (patients get notified)
4. As patients arrive:
   - Find their token number in the queue
   - Click **"Mark Arrived"**
5. When doctor is ready for next patient:
   - Click **"Start Consultation"** for the first arrived patient
   - Doctor status automatically changes to "With Patient"
6. When consultation ends:
   - Click **"Complete"**
   - Doctor status automatically changes to "Available"
   - Move to next patient

### Step 5: Test Multi-Doctor Management (Admin Only)

Login as admin (e.g., `99900 00001`):

1. **View all doctors** - See complete list with stats
2. **Add new doctor** - Click + button (top right)
3. **Switch between doctors** - Test queue for different doctors
4. **View Activity Logs** - Check handler actions (use bottom navigation)
5. **Manage handlers** - Add new handlers if needed

## Common Test Scenarios

### Scenario 1: Rush Hour
**Goal:** Test handling multiple patients quickly

1. Login as handler
2. Select a busy doctor (one with multiple waiting patients)
3. Rapidly mark patients as "Arrived" as they come in
4. Progress patients through: Arrived → With Doctor → Complete
5. Verify the queue updates correctly

### Scenario 2: Doctor Delay
**Goal:** Test notification system

1. Login as handler
2. Select a doctor with waiting patients
3. Set doctor status to "Not Arrived"
4. Verify alert shows number of patients to be notified
5. Later, set doctor to "Available" when they arrive

### Scenario 3: No Show Patients
**Goal:** Test removing patients from queue

1. Find a patient in "Waiting" status
2. Click "No Show" button
3. Verify patient is marked as no_show
4. Check if it affects queue statistics

### Scenario 4: Multi-Handler Testing
**Goal:** Test concurrent handlers (requires 2 browser tabs)

1. **Tab 1:** Login as Alice Smith (`99900 00001`)
2. **Tab 2:** Login as Sarah Wilson (`99900 00004`)
3. Both select the same doctor
4. **Tab 1:** Mark a patient as "Arrived"
5. **Tab 2:** Refresh to see updates (currently no real-time sync)
6. Take turns managing different patients

## Testing Checklist

### Basic Functionality
- [ ] Login as handler
- [ ] View doctors list
- [ ] See accurate patient counts
- [ ] Select a doctor to view queue
- [ ] Navigate back to doctors list

### Doctor Management
- [ ] View doctor status
- [ ] Change doctor status (Not Arrived → Available → With Patient → Break)
- [ ] Receive notification alerts for delayed doctors
- [ ] See doctor statistics update

### Patient Queue Management
- [ ] View all patients for selected doctor
- [ ] See patients sorted by queue position
- [ ] Mark patient as "Arrived"
- [ ] Start consultation (patient status → "With Doctor")
- [ ] Complete consultation
- [ ] Mark patient as "No Show"
- [ ] View patient details (name, age, reason, times)

### Admin Features (Admin handlers only)
- [ ] Add new doctor
- [ ] View analytics dashboard
- [ ] Add new handler
- [ ] View activity logs
- [ ] See all clinic-wide statistics

### Visual & UX
- [ ] Status badges show correct colors
- [ ] Statistics update when status changes
- [ ] Buttons are disabled when not applicable
- [ ] Back button returns to doctors list
- [ ] Mobile-friendly layout works well
- [ ] Action buttons have good touch targets

## Known Behavior

### Data Persistence
- All data is stored in memory (App.tsx state)
- Refreshing the page will reset to default test data
- No real-time sync between browser tabs/windows

### Test Data
- Default test patients may not exist - you can book appointments from patient accounts
- To add test patients: Login as a patient (`98765 43210`) and book appointments
- Clinic 1 (City General) uses time-based booking
- Clinic 2 (Heart Care) uses token-only booking

### Automatic Updates
- When patient status → "With Doctor", doctor status → "With Patient"
- When patient status → "Completed", doctor status → "Available"
- All status changes are logged to Activity Logs

## Tips for Effective Testing

1. **Start fresh**: Refresh the page to reset data between test sessions
2. **Use realistic flow**: Follow the natural patient journey: Waiting → Arrived → With Doctor → Complete
3. **Test edge cases**: Try clicking buttons rapidly, switching doctors quickly
4. **Check statistics**: After each action, verify the counts update correctly
5. **Test both roles**: Try admin and regular handler to see permission differences
6. **Cross-browser testing**: Test in Chrome, Safari, Firefox to ensure compatibility

## Troubleshooting

**Issue: No patients showing**
- Solution: Book appointments from patient account first, or use patients that were pre-loaded

**Issue: Can't change patient status**
- Check: Patient might be in a terminal state (Completed, No Show, Missed)
- Check: Make sure you're selecting the right status for current patient state

**Issue: Doctor status not changing**
- Solution: Only admin handlers can change doctor status in some cases
- Check: Status menu should appear when clicking "Change Status"

**Issue: Statistics not updating**
- Solution: Navigate away and back to refresh the view
- This is expected behavior - no real-time sync yet

## Next Steps

After testing handlers, you can:
1. Test the complete flow by logging in as different user types
2. Book appointments from patient accounts to create test data
3. Test clinic admin features (add doctors, handlers, view logs)
4. Prepare for Firebase migration with real-time sync

---

**Need Help?** Check TEST_CREDENTIALS.md for all available test accounts.
