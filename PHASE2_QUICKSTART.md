# 🚀 Phase 2 Quick Start: Study Materials Hub

**Goal:** Enable staff to upload study materials (notes, manuals, question papers) and allow students to search/download them.

---

## 📋 Prerequisites

- [x] Phase 1 complete (Authentication, NOC, Academic Tracker, Timetable)
- [x] Database schema has `StudyMaterial` model (already exists)
- [x] Backend and frontend running on localhost

---

## ⚡ Quick Implementation Steps

### Step 1: Install Dependencies (2 min)

```powershell
cd backend
npm install multer
```

### Step 2: Create Files (Copy from COMPREHENSIVE_PROJECT_ANALYSIS.md)

#### Backend Files (30 min)
```
backend/
├── utils/
│   └── fileUpload.util.js          ← CREATE (multer config)
├── controllers/
│   └── materials.controller.js     ← CREATE (5 functions)
└── routes/
    └── materials.routes.js         ← CREATE (route definitions)
```

**Copy code from:** `COMPREHENSIVE_PROJECT_ANALYSIS.md` → Phase 2 → Steps 2, 3, 4

#### Frontend Files (45 min)
```
frontend/src/
├── pages/materials/
│   ├── MaterialsList.js            ← CREATE (search/download UI)
│   └── MaterialUpload.js           ← CREATE (upload form)
└── services/
    └── apiService.js               ← UPDATE (add materialsService)
```

**Copy code from:** `COMPREHENSIVE_PROJECT_ANALYSIS.md` → Phase 2 → Steps 6, 7, 8

### Step 3: Register Routes (5 min)

**Update `backend/server.js`:**
```javascript
// Add import (around line 10)
import materialsRoutes from './routes/materials.routes.js';

// Add route (around line 37)
app.use('/api/materials', materialsRoutes);
```

**Update `frontend/src/App.js`:**
```javascript
// Add imports
import MaterialsList from './pages/materials/MaterialsList';
import MaterialUpload from './pages/materials/MaterialUpload';

// Add routes (around line 150, replace the placeholder)
<Route 
  path="/materials" 
  element={
    <PrivateRoute>
      <MaterialsList />
    </PrivateRoute>
  } 
/>
<Route 
  path="/materials/upload" 
  element={
    <PrivateRoute allowedRoles={['HOD', 'ADMIN', 'FACULTY']}>
      <MaterialUpload />
    </PrivateRoute>
  } 
/>
```

### Step 4: Create Upload Directory (1 min)

```powershell
cd backend
mkdir -p uploads/study-materials
```

### Step 5: Test (10 min)

#### Restart Servers
```powershell
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

#### Test as Staff
1. Login as HOD: `library@cambridge.edu.in` / `Staff@123`
2. Navigate to: http://localhost:3000/materials/upload
3. Fill form:
   - Title: "Database Management System Notes"
   - Department: CSE
   - Semester: SEM_3
   - Subject: "DBMS"
   - Category: "NOTES"
   - File: Upload any PDF
4. Click "Upload Material"
5. Navigate to: http://localhost:3000/materials
6. Verify material appears in list

#### Test as Student
1. Login as student: `gowrishh.cse.nc@cambridge.edu.in` / OTP: `893586`
2. Navigate to: http://localhost:3000/materials
3. Verify only CSE SEM_3 materials visible
4. Click "Download" button
5. Verify file downloads

---

## 🎨 Optional Enhancements

### Add Dashboard Widget (10 min)

**Update `frontend/src/pages/Dashboard.js`:**

Add to `studentModules` array (around line 75):
```javascript
{ 
  title: 'Study Materials', 
  description: 'Access notes, manuals, and question papers', 
  link: '/materials', 
  icon: 'library',
  color: 'bg-purple-500' 
},
```

Add to `staffModules` array (around line 85):
```javascript
{ 
  title: 'Study Materials', 
  description: 'Upload and manage study materials', 
  link: '/materials/upload', 
  icon: 'library',
  color: 'bg-purple-500' 
},
```

Update `getModuleIcon()` function (around line 56):
```javascript
case 'library': 
  return <LibraryIcon className="w-6 h-6" />;
```

---

## ✅ Success Checklist

Phase 2 is complete when:

- [ ] Staff can upload materials via `/materials/upload`
- [ ] Students see only materials for their dept/semester
- [ ] Download counter increments on each download
- [ ] Staff can delete their own materials
- [ ] Files are stored in `uploads/study-materials/`
- [ ] Audit logs record material uploads/deletes
- [ ] Dashboard has "Study Materials" card
- [ ] Search/filter works (subject, category)

---

## 🐛 Common Issues & Fixes

### Issue 1: "multer is not defined"
**Fix:** Make sure you installed multer: `npm install multer`

### Issue 2: Upload directory not found
**Fix:** Create manually: `mkdir uploads/study-materials` in backend folder

### Issue 3: File not downloading
**Fix:** Check `filePath` in database matches actual file location

### Issue 4: Students see all materials
**Fix:** Verify `user.department` and `user.semester` are set correctly in localStorage

### Issue 5: 403 Forbidden on upload
**Fix:** Check user role is HOD/ADMIN/FACULTY, not STUDENT

---

## 📊 Estimated Time

- **Backend Setup:** 35 min
- **Frontend Setup:** 50 min  
- **Testing:** 10 min  
- **Optional Dashboard:** 10 min

**Total:** ~1.5 hours ⏱️

---

## 🔜 Next Phase

After Phase 2 is complete and tested, proceed to:

**Phase 3: Fee Management** → `COMPREHENSIVE_PROJECT_ANALYSIS.md` → Phase 3

This will add:
- Fee structure by department/semester
- Payment tracking
- Receipt generation (PDF)
- Payment history

---

**Ready to start? Copy the code from `COMPREHENSIVE_PROJECT_ANALYSIS.md` and begin!** 🚀
