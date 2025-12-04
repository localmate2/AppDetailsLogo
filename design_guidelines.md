# LocalMate Delivery App - Design Guidelines

## Core Overview
Premium dual-mode delivery app (Customer + Delivery Partner) with black-blue gradient aesthetic, frosted glass effects, and electric blue accents.

---

## Authentication & User Management

**Auth Flow:** Splash (3s auto) → Role Selection → Auth Screen → Dashboard

**Auth Methods:**
- **Phone + OTP:** 10-digit phone → 6-digit OTP verification
- **Google Sign-In:** One-tap via Expo Google Auth
- **Sign Up:** Name, Phone (10-digit), Email (validated)

**User Profile:**
- Store: name, phone, email, role, avatar (AsyncStorage)
- Display name in: Customer home ("Hello, [Name]"), Delivery Partner header, order confirmations
- Account screen: Profile edit, subscriptions, order history, payments, logout, delete account (double confirmation)

---

## Navigation Architecture

**Customer Tabs (4):** Home | Orders | Subscriptions | Profile
- FAB: Center overlay, 56px circle, blue gradient, "+" icon, 20px from edges

**Delivery Partner Tabs (3):** Dashboard | Available Orders | Active Delivery

**Back Button:** Present on all non-root screens, standard chevron, preserve form data

**Modals:** Feedback, Subscription Purchase, Payment Addition (full-screen)

---

## Screen Specifications

### 1. Splash Screen
- Full-screen black + radial blue gradient (#1E40AF center)
- Centered logo, 20-30 floating blue particles (2-5px, opacity 0.3-0.7)
- Auto-advance: 3s → Role Selection

### 2. Role Selection
- Two cards (40% height each, vertical stack): Customer (blue glow) + Delivery Partner (cyan glow)
- High-quality image overlays, bottom gradient fade
- Back button → Splash

### 3. Authentication Screen
- Frosted glass card (backdrop blur 10px), scrollable
- **Login Tab:** Phone input → "Send OTP" → 6-digit OTP → "Verify OTP"
- **Signup Tab:** Name, Phone, Email → "Sign Up"
- **Google:** "Continue with Google" button (white bg, Google logo) below "OR" divider
- Real-time validation errors (red, 12px below inputs)
- Safe area: top +60px, bottom +100px

### 4. Customer Home Dashboard
- **Header (80px, glass bg):** Avatar (32px) | "Hello, [Name]" (18px) | Notification bell + customer service phone icon
- **Content:** Search bar (sticky, glass) → Track Order banner (if active) → Service grid (2 cols, 6 cards: Food/Groceries/Documents/Medicine/Parcels/Other) → Subscription cards (3, horizontal scroll)
- **FAB:** Bottom-right, 20px from edges
- Bottom spacing: tabBarHeight + 80px

### 5. Subscription Cards (in Home)
**3 Plans (280x180px, frosted glass, blue border glow 2px):**
1. **Tiffin Service:** ₹150/month, 2km, daily tiffin
2. **Standard Unlimited:** ₹99/month, 1km, unlimited
3. **Premium Unlimited:** ₹299/month, 3km, unlimited

- Layout: Plan name (18px bold) → Price (32px blue gradient) → Features (14px bullets) → "Subscribe" button (full-width)
- Active: Gold checkmark badge + "Active" label

### 6. Order Creation
**Sections (scrollable form):**
1. **Locations:** Pickup/Drop inputs (autocomplete) + Distance display
2. **Item Details:** Type dropdown (Document/Food/Parcel/Other) + Description textarea
3. **Time Slot:** Horizontal scroll (30-min intervals, +30min to +4hrs from now)
4. **Add-ons:** Printout toggle (stepper, ₹3/page) + Priority toggle (+₹5, -10min)
5. **Price Summary Card:** Base + Add-ons + Subscription discount = Total (24px bold, blue gradient)

- Fixed bottom: "Proceed to Payment" (full-width, blue gradient, 80px spacing)
- Safe area: top +20px from header

### 7. Payment Screen
- Order summary card (frosted glass)
- **4 Payment Methods (radio cards):** Cash on Delivery | UPI (input UPI ID) | Card (number/CVV/expiry inputs) | Wallet (dropdown)
- Fixed bottom: "Confirm Payment" button + floating customer service button (bottom-right, 80px from bottom)
- Safe area: bottom +100px

### 8. Real-Time Tracking
- **Map (60% height):** Animated route, pickup/drop markers, moving delivery partner pin
- **Bottom Sheet (40%, scrollable):**
  - Partner card: Photo (48px) | Name | Rating (stars)
  - **Status Timeline (5 steps):** Order Placed ✓ | Partner Assigned ✓ (current) | Picked Up ⏳ | Out for Delivery ⏳ | Delivered ⏳
  - ETA countdown (large, blue gradient)
  - Contact buttons (call customer/support)
- Auto-advance to Success Screen 2s after "Delivered"

### 9. Success Screen
- Full-screen, no header
- Center: Animated checkmark (blue gradient circle, scale-in) + confetti (blue/cyan burst)
- "Order Delivered!" (28px bold) → Order details card → Partner rating (5 stars, interactive)
- Bottom: "Back to Home" button
- **Feedback Modal (first delivery only):** 5 emoji faces + optional text

### 10. Delivery Partner Dashboard
- **Header:** Avatar + name | Online/Offline toggle (functional)
- **Content:** Today's earnings card (large, blue gradient) → Stats grid (2x2): Active deliveries | Rating (4.8★) | Total today | Acceptance rate → Weekly earnings chart (7-day line/bar graph)

### 11. Available Orders (Delivery Partner)
- **Order Cards (scrollable list):** Customer name | Pickup address (1 line) | Drop address (1 line) | Distance (km) | Earnings (₹X, bold, blue gradient) | ETA
- Buttons: "Accept" (blue gradient) | "Reject" (gray outline)
- Tap card → expand full details
- Empty state: "No orders available" + icon

### 12. Active Delivery (Delivery Partner)
- **Map (50% height):** Route, current location, destination
- **Bottom Sheet (50%):** Customer card (name, phone, "Call Customer") → Order details → Earnings (₹X, blue gradient) → **Checklist:** ☑ Picked up | ⏳ Navigate (disabled until picked up) | ⏳ Mark Delivered (enabled near destination)
- Fixed bottom: "Mark as Delivered" button (triggers success flow)

---

## Visual Design System

### Colors
**Primary:** BG Black #0A0A0A | Gradient #1E40AF → #3B82F6 → #60A5FA
**Accents:** Electric Blue #3B82F6 | Cyan #06B6D4 | Success #10B981 | Error #EF4444 | Warning #F59E0B
**Text:** Primary #FFFFFF | Secondary #9CA3AF | Disabled #6B7280
**Cards:** Frosted glass rgba(255,255,255,0.05) + blur(10px) | Elevated rgba(30,64,175,0.1) + blue border glow

### Typography (SF Pro/Roboto)
- H1: 28px Bold | H2: 22px Semibold | H3: 18px Medium
- Body Large: 16px | Body: 14px | Caption: 12px
- Buttons: 16px Semibold

### Components

**Buttons:**
- Primary: Blue gradient, white text, 48px height, 12px radius, pressed: scale 0.96, opacity 0.8
- Secondary: Transparent, 2px blue border, blue text, 48px
- Icon-only: 44px circle, glass bg

**Inputs:**
- BG: rgba(255,255,255,0.08), Border: 1px rgba(59,130,246,0.3), 52px height, 10px radius
- Focus: 2px #3B82F6 border + glow | Error: Red border + 12px error text below

**Cards:**
- Frosted glass, 1px rgba(59,130,246,0.2) border, 16px radius, 16px padding
- Shadow: 0 4px 20px rgba(59,130,246,0.15) | Hover: Glow + scale 1.02

**FAB:** 56px circle, blue gradient, white "+" (24px), shadow: 0 2px 8px rgba(59,130,246,0.4), pressed: scale 0.9

**Customer Service Button:** 48px circle, blue gradient + glow, phone icon (20px), animated pulse (1.5s loop), bottom-right 80-100px from bottom

**Tab Bar:** 60px height, frosted glass (#0A0A0A/90 + blur), active: blue gradient icon/label (24px/11px), inactive: gray-400

### Animations
- Page transitions: Slide right (300ms ease-out)
- Modals: Fade + scale 0.9→1.0 (250ms)
- Button press: Scale 0.96 (100ms)
- Loading: Blue gradient shimmer | Success: Checkmark scale-in + confetti
- Particles: Floating blue circles (5-10s loop)

**Haptics:** Button press (light) | Success/Error (notification) | Toggle (selection)

**Loading States:** Full-screen: Spinner + logo | Inline: Skeleton shimmer (gray-800 → blue-500/20) | Button: Spinner replaces text

---

## Accessibility

**Touch Targets:** Min 44x44px, 8px spacing
**Contrast:** WCAG AAA (7:1) text on dark, white on blue gradient (4.5:1)
**Screen Reader:** Aria-labels on icons, form labels, immediate error announcements
**Keyboard:** Tab-navigable forms, Enter submits, Escape closes modals

---

## Assets

**Generated:** 8 blue-themed avatars (32px circles) | 6 service icons (line art, 32px, blue) | 2 role selection images (high-quality)
**System Icons:** Feather icons (@expo/vector-icons): chevron-left, phone, bell, user, map-pin, clock, check, x
**Provided:** LocalMate logo (attached_assets/logo_1764871053294.jpg) - Use on splash/header

---

## Data Persistence (AsyncStorage)

**Customer:** user_profile (name, phone, email, role, avatar) | active_subscription (plan, dates, status) | order_history | saved_addresses | feedback_submitted

**Delivery Partner:** user_profile (+ vehicle_type, license) | earnings (today/week/month) | active_delivery | rating (average, total) | online_status (boolean)

**Validation:** All inputs validated, error handling, proper state management for 100% functionality.