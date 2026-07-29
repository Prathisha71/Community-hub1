# CommunityHub - Comprehensive Platform Overview & Data Architecture

---

### 📊 Seed & Dummy Test Data Pre-loaded
To test every single feature end-to-end out of the box, CommunityHub comes populated with rich, production-grade test data:
- **8 Active Pre-loaded Communities**:
  1. *Main Community* (General Networking - New York)
  2. *Developers & Tech Hub* (Software & AI - San Francisco)
  3. *Entrepreneurs & Startup Club* (Business - Austin)
  4. *Creative Designers Circle* (UI/UX & Design - London)
  5. *Fitness & Health Network* (Wellness - Chicago)
  6. *Digital Marketing Guild* (Growth Advertising - Toronto)
  7. *Real Estate & Investors Network* (Property & Finance - Miami)
  8. *AI & Robotics Forum* (Autonomous Tech - Seattle)
- **Pre-Seeded User Account (`Prathisha` / `7904170148`) (`db.js`)**:
  - Pre-loaded phone number `7904170148` with password `password123` in the initial database seed array.
  - Member `Prathisha` is now permanently registered and ready to sign in anytime!
- **End-to-End Community Join & Transfer Request Workflow (`CommunityPortal.js`, `ApprovalsScreen.js` & `db.js`)**:
  - **Member Experience**: When a member requests to join a different community from the Community Portal, an entry is created in `CommunityRequests` and the button immediately transforms into **"Requested (Pending Approval)"** (disabled state with clock icon).
  - **Admin Approval**: Admins receive the request in the new **Community Requests** tab on the **Pending Approvals** screen (`ApprovalsScreen.js`), displaying the member's current vs requested community.
  - **Real-Time Synchronized Approval & Notification**: When the Admin clicks **"Approve Access"**, the member's `communityId` is updated in real time, and an approval notification is delivered directly to the member.
- **Events Created by 6+ Different Members**:
  - Events published across communities by different members:
    - *John Doe* (Main Community Summit 2024 - Banner & Photo)
    - *Sarah Smith* (UI/UX Design Systems Workshop - Banner & Photo)
    - *Michael Brown* (FinTech Founders & VC Pitch Session - Banner & Photo)
    - *Emily Davis* (Annual Health & Fitness Marathon - Banner & Photo)
    - *David Wilson* (Cloud & AI Microservices Summit - Banner & Photo)
    - *Jessica Taylor* (Robotics & Autonomous Tech Live Demo - Banner & Photo)
- **Single Community Registration & Access Control**:
  - During member registration (`MemberRegistration.js`), members choose 1 community to join.
  - Members are scoped exclusively to their approved active community (`user.communityId`).
  - Members can explore all 8 communities in `CommunityPortal.js` ("Explore Communities").
  - To switch or join another community, members click **"Request to Join"**, which submits a request to the Admin for approval.

---

## 🛠️ Technology Stack & Architecture
- **Framework**: React Native with Expo (v57.0.0+ for Web & Mobile compatibility).
- **Navigation**: React Navigation (Native Stack & Bottom Tabs) with strict session-aware role routing (Admin vs. Member).
- **Database & Persistence**: SQLite Database (`expo-sqlite` on native platforms with a reactive local web persistence bridge in `src/database/db.js`).
- **State Management & Authentication**: React Context API (`AuthContext`, `ThemeContext`) with AsyncStorage session caching.
- **UI & Design System**: Custom Vanilla CSS design tokens (`src/theme/theme.js`) featuring rich aesthetics, soft borders, modern typography, elevation shadows, and clean light mode layout.
- **Error Handling**: Application-wide `ErrorBoundary` wrapper preventing blank screen crashes.

---

## 🚀 Complete Feature Matrix (Phases 1, 2 & 3 Completed)

### 🔐 1. Authentication & Session Security
- **Multi-Role Login**: Separate entry points for Administrator and Member login.
- **Member Registration**: Full registration flow capturing profile photo, full name, phone number, company name, community ID selection, reference phone, and password.
- **Registration Status Verification (`CheckStatus.js`)**: Real-time status checking (Pending, Approved, Rejected, Suspended) with appropriate actions.
- **Persistent Session Storage**: Automatic re-authentication on application launch.

---

### 👑 2. Administrator Suite
- **Admin Dashboard (`AdminDashboard.js`)**: Key metric cards (Total Communities, Total Members, Pending Approvals, Active Events, Discussions) and quick action shortcuts.
- **Community Management (`CommunitiesList.js`, `ManageCommunity.js`)**:
  - Create, view, edit, search, and delete communities.
  - Set category, rules, maximum member limit, country/state/city, contact info, and visibility settings.
- **Member Approvals (`ApprovalsScreen.js`)**: Review pending registration requests with one-tap **Approve** or **Reject** decisions (web-compatible `window.confirm` dialogs).
- **Members Directory (`MembersList.js`, `MemberProfile.js`)**: Search, filter by community, view member profiles, change member status (Approved, Suspended, Rejected), or assign/reassign members to specific communities.
- **Moderation Dashboard (`ModerationDashboard.js`)**: Review content reports filed against discussions, replies, or business offers, with actions to dismiss or delete reported items.

---

### 📅 3. Event Management & Automatic Calendar Sync
- **Event Creation & Banner Upload (Members & Admin)**:
  - Both members and admins can create and publish events via **"+ New Event"** button in `EventsList.js`.
  - Supports custom **Event Banner Image URL** upload, full schedule, venue/link, speaker details, capacity limits, and deadlines.
  - **QR Code Attendance Scanning (`QRScannerModal.js`)**: Scan attendee QR codes with validation checks (event match, cancellation check, expiry check, duplicate scan detection).
  - **Attendance Dashboard**: Real-time stats for Total Registered, Present, Absent, Late, Remaining Seats, and Attendance Percentage.
- **Member Events Portal & Automatic Calendar Addition**:
  - Browse upcoming, registered, and past community events.
  - **Automatic Calendar Addition**: Registering for an event automatically adds it to the user's personal `CalendarScreen.js` view.
  - **Automatic Seat Management**: Available seats auto-decrease on registration and auto-increase on cancellation. Disables registration when full ("Event Full") or deadline passed ("Registration Closed").
  - **"My Event QR Code" (`QRCodeModal.js`)**: Displays unique digital pass with Event ID, Registration ID, Timestamp, and Verification Token.

---

### 💬 4. Discussion Board & Moderation Controls
- **Discussion Board (`DiscussionsList.js`, `DiscussionDetails.js`)**:
  - Post discussion topics with title, category selection, and descriptions.
  - Search and filter topics by category.
  - Interactive discussion threads with reply box and heart likes.
  - **Individual Chat Message Deletion**: Members can delete their own individual chat messages / replies directly inside `DiscussionDetails.js`. Entire topic deletion is disabled on main list cards to prevent accidental deletion.
- **Pin & Lock Moderation**:
  - **Pin / Unpin**: Admins can pin topics to display a Pinned Badge and sort at the top.
  - **Lock / Unlock**: Admins can lock topics to disable replies, likes, and edits/deletes while keeping text readable.

---

### 📣 5. Engagement & Business Offers
- **Offers Search (`OffersList.js`)**: Instant case-insensitive search filtering by title, business name, description, category, and phone number with isolated community scope.
- **Polls Engine (`AdminPollsList.js`, `CreatePoll.js`, `PollsList.js`)**: Admin creation of multi-option polls with live voting percentages.
- **Announcements System (`AdminAnnouncementsList.js`, `CreateAnnouncement.js`, `AnnouncementsList.js`)**: Priority broadcasts with instant notifications.

---

### 👤 6. Member & Admin Profiles
- **Member Profile (`MyProfile.js`)**: Upload, update, or remove profile photo with real-time app-wide updates.
- **Admin Profile (`AdminProfile.js`)**: Update admin profile info and avatar.

---

### 🔔 7. Notifications & Global Features
- **Notification Center (`NotificationCenter.js`)**: Real-time notification list.
- **Dynamic Badge Counter**: Live unread notification count badge over navigation bar bell icons.
