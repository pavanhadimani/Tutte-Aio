# Mobile UI Quick Reference Guide

## Navigation Simplified ✨

### Desktop View (768px+)
```
┌────────────────────────────────────────────────────────┐
│ [Logo] [Dashboard] │ [User: John...] [Logout]          │
└────────────────────────────────────────────────────────┘
```
- Clean horizontal layout
- User name truncated at 150px
- Direct access to Dashboard
- Quick logout option

### Mobile View (<768px)
```
┌────────────────────────────────────┐
│ [Logo]                     [☰]     │
└────────────────────────────────────┘
        ↓ Tap hamburger icon
┌────────────────────────────────────┐
│ ╔════════════════════════════════╗ │
│ ║  👤 John Doe                   ║ │
│ ║     Student • CSE              ║ │
│ ╚════════════════════════════════╝ │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ 🏠 Dashboard                   │ │
│ └────────────────────────────────┘ │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ 🚪 Logout                      │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```
- Hamburger menu (☰)
- User info card
- Dashboard button
- Logout button
- All features accessible via Dashboard

---

## Dashboard Layout

### Mobile (320px - 767px)
```
┌──────────────────────────────┐
│ Welcome back, John! 🎓       │
│ CSE | Sem 3 | 1CR21CS001      │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ 📊 PENDING NOCs          │ │
│ │ 5                        │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ ✅ APPROVED NOCs         │ │
│ │ 12                       │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Quick Actions                │
│ ┌──────────────────────────┐ │
│ │ 📚 Study Materials       │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 💰 Fee Management        │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 📁 Documents             │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
- Single column layout
- Full-width cards
- Easy scrolling
- Large touch targets

### Tablet (768px - 1023px)
```
┌─────────────────────────────────────────────────┐
│ Welcome back, John! 🎓                          │
├───────────────────┬───────────────────┬─────────┤
│ PENDING NOCs   5  │ APPROVED NOCs  12 │ ...     │
├───────────────────┴───────────────────┴─────────┤
│ Quick Actions                                   │
├───────────────────┬───────────────────┬─────────┤
│ 📚 Study Materials│ 💰 Fee Management │ 📁 Docs │
│                   │                   │         │
└───────────────────┴───────────────────┴─────────┘
```
- 2-3 column grid for stats
- 2-4 column grid for actions
- Better space utilization

---

## Document Vault

### Mobile View
```
┌──────────────────────────────┐
│ Document Vault               │
│ ┌──────────────────────────┐ │
│ │ 📤 Upload Document       │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ [All] [ID] [Cert] [Mark]     │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ 📁 My Certificate        │ │
│ │ CERTIFICATE              │ │
│ │ ───────────────────────  │ │
│ │ 2.5 MB • 12/11/2025     │ │
│ │ ┌─────────┐ ┌─────────┐ │ │
│ │ │ Get     │ │ Delete  │ │ │
│ │ └─────────┘ └─────────┘ │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 📁 ID Proof              │ │
│ │ ID_PROOF                 │ │
│ │ ...                      │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
- Full-width upload button
- Horizontal filter chips
- Single column document cards
- Compact button text on mobile

### Upload Modal (Mobile)
```
┌──────────────────────────────┐
│ Upload Document          [×] │
├──────────────────────────────┤
│ Title *                      │
│ ┌──────────────────────────┐ │
│ │ My Certificate           │ │
│ └──────────────────────────┘ │
│                              │
│ Category *                   │
│ ┌──────────────────────────┐ │
│ │ Certificate         ▼    │ │
│ └──────────────────────────┘ │
│                              │
│ File * (Max 10MB)            │
│ ┌──────────────────────────┐ │
│ │ 📷 Choose File...        │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │        Upload            │ │ ← Primary button on top
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │        Cancel            │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
- Scrollable modal (90vh max)
- Stacked buttons (submit on top)
- Camera access for file input
- Touch-friendly form fields

---

## Fee Management

### Mobile Card View (<768px)
```
┌──────────────────────────────┐
│ Fee Management               │
│ ┌──────────────────────────┐ │
│ │ 💳 Submit Payment        │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ Total Fee                │ │
│ │ ₹50,000                  │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Paid Amount              │ │
│ │ ₹30,000                  │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Recent Transactions          │
│ ┌──────────────────────────┐ │
│ │ 12/11/2025    [VERIFIED] │ │
│ │ ₹10,000                  │ │
│ │ UPI | TUITION_FEE        │ │
│ │ [COMPLETED] [Receipt]    │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 05/11/2025    [PENDING]  │ │
│ │ ₹5,000                   │ │
│ │ UPI | LIBRARY_FEE        │ │
│ │ [PENDING] [View]         │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
- Card-based transaction view
- No horizontal scroll
- Easy-to-read layout
- Quick action buttons

### Desktop Table View (768px+)
```
┌─────────────────────────────────────────────────────────┐
│ Recent Transactions                                     │
├──────┬────────┬────────┬─────────┬────────┬────────────┤
│ Date │ Amount │ Mode   │ Category│ Status │ Actions    │
├──────┼────────┼────────┼─────────┼────────┼────────────┤
│ 12/11│ ₹10,000│ UPI    │ TUITION │VERIFIED│ Receipt    │
│ 05/11│ ₹5,000 │ UPI    │ LIBRARY │PENDING │ View       │
└──────┴────────┴────────┴─────────┴────────┴────────────┘
```
- Traditional table layout
- All columns visible
- Hover effects
- Compact design

### Payment Modal (Mobile)
```
┌──────────────────────────────┐
│ Submit Payment           [×] │
├──────────────────────────────┤
│ Amount Paid *                │
│ ┌──────────────────────────┐ │
│ │ 5000                     │ │
│ └──────────────────────────┘ │
│                              │
│ Payment Mode *               │
│ ┌──────────────────────────┐ │
│ │ UPI              ▼       │ │
│ └──────────────────────────┘ │
│                              │
│ Payment Screenshot *         │
│ ┌──────────────────────────┐ │
│ │ 📷 Take Photo / Choose   │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ ⚠️ Note: Payment will be    │
│ verified by Accounts Section │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │   Submit Payment         │ │ ← Submit on top
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │       Cancel             │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
- 6-field form
- Camera support for screenshots
- UPI transaction ID field
- Verification workflow

---

## Responsive Breakpoints

```
┌─────────┬──────────┬───────────┬──────────┐
│ Mobile  │  Small   │  Medium   │  Large   │
│ <640px  │ 640-767px│ 768-1023px│  1024px+ │
├─────────┼──────────┼───────────┼──────────┤
│ 1 col   │ 2 cols   │ 2-3 cols  │ 3-4 cols │
│ Stack   │ Some grid│ Grid      │ Full Grid│
│ Full-W  │ Flex     │ Flex      │ Flex     │
└─────────┴──────────┴───────────┴──────────┘
```

### Key Sizes
- **Mobile Portrait:** 375px (iPhone)
- **Mobile Landscape:** 667px
- **Tablet Portrait:** 768px (iPad)
- **Desktop:** 1280px+ (Standard)

---

## Touch Target Guidelines

```
Minimum Touch Target: 44px × 44px

Button Padding Examples:
- py-2.5 = 10px (40px total with content)
- py-3   = 12px (48px total with content) ✅ Recommended
- py-4   = 16px (64px total with content)

Icon Sizes:
- Mobile: w-4 h-4 (16px) to w-6 h-6 (24px)
- Desktop: w-5 h-5 (20px) to w-8 h-8 (32px)
```

---

## Color Coding

### Status Badges
```
🟢 VERIFIED   - Green (bg-emerald-100, text-emerald-800)
🟡 PENDING    - Yellow (bg-amber-100, text-amber-800)
🔴 REJECTED   - Red (bg-red-100, text-red-800)
```

### Fee Cards
```
🔵 Total Fee     - Blue gradient
🟢 Paid Amount   - Green gradient
🔴 Pending       - Red gradient (if > 0)
🟢 All Paid      - Green gradient (if 0)
```

---

## Interactive States

### Buttons
```
Default:   bg-blue-600
Hover:     bg-blue-700
Active:    scale-95 (touch feedback)
Disabled:  opacity-50
```

### Cards
```
Default:   shadow-sm
Hover:     shadow-md
Active:    scale-95
```

---

## Typography Scale

```
Mobile → Desktop

Headings:
H1: text-2xl → sm:text-3xl (24px → 30px)
H2: text-xl  → sm:text-2xl (20px → 24px)
H3: text-lg  → sm:text-xl  (18px → 20px)

Body:
text-sm → sm:text-base (14px → 16px)

Small:
text-xs (12px) - Consistent
```

---

## Spacing System

```
Mobile → Desktop

Container Padding:
px-3 → sm:px-4 → lg:px-8 (12px → 16px → 32px)

Vertical Spacing:
py-4 → sm:py-8 (16px → 32px)

Card Padding:
p-4 → sm:p-6 (16px → 24px)

Gaps:
gap-3 → sm:gap-4 → lg:gap-6 (12px → 16px → 24px)
```

---

## Best Practices Applied ✅

1. ✅ **Mobile-First:** All styles start with mobile, then enhanced
2. ✅ **Touch Targets:** Minimum 44px for all interactive elements
3. ✅ **No Horizontal Scroll:** All content fits viewport width
4. ✅ **Readable Text:** Minimum 14px font size on mobile
5. ✅ **Visual Feedback:** Active states on all buttons/cards
6. ✅ **Accessible Contrast:** WCAG AA compliant colors
7. ✅ **Logical Flow:** Important actions prominently placed
8. ✅ **Consistent Spacing:** Tailwind spacing scale throughout
9. ✅ **Fast Interaction:** Instant visual feedback
10. ✅ **Camera Support:** File inputs work with mobile cameras

---

## Testing Checklist

### Functionality
- [ ] Hamburger menu opens/closes
- [ ] All dashboard cards clickable
- [ ] Document upload works (camera access)
- [ ] Payment submission with screenshot
- [ ] View/download receipts
- [ ] Filter buttons work
- [ ] Modals scroll properly
- [ ] Logout works from mobile menu

### Visual
- [ ] No horizontal scroll on any page
- [ ] Text is readable (not too small)
- [ ] Touch targets are adequate (44px+)
- [ ] Cards stack properly on mobile
- [ ] Buttons have visual feedback
- [ ] Modals don't overflow screen

### Performance
- [ ] Page loads fast on mobile
- [ ] Smooth animations
- [ ] No layout shift
- [ ] Images load properly

---

**Quick Start: Test on Chrome DevTools**
1. Open DevTools (F12)
2. Click "Toggle device toolbar" (Ctrl+Shift+M)
3. Select "iPhone 12 Pro" or "iPad"
4. Test all features!
