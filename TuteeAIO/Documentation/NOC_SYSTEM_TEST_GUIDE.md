# Quick commands for testing the NOC system

## Starting the Development Server
```bash
# Start the Django backend
cd /path/to/TuteeAIO
python manage.py runserver 0.0.0.0:8000

# In a separate terminal, start the frontend
cd /path/to/TuteeAIO/frontend
npm run dev
```

## Test User Credentials

### Students:
- Username: student1
- Password: password123

### Department Users:
- Exam Cell:
  - Username: examcell
  - Password: password123
  
- Library:
  - Username: library
  - Password: password123

- Accounts:
  - Username: accounts
  - Password: password123

### HOD Users:
- CS HOD:
  - Username: hodcs
  - Password: password123

- EC HOD:
  - Username: hodec
  - Password: password123

## Testing Workflow

1. Login as a student
2. Create a new NOC request (either Exam Hall Ticket or Document Return)
3. Verify that the request appears in the student dashboard
4. Login as each department user and approve the request
5. Verify that the approvals appear correctly on the student dashboard
6. Once all departments have approved, verify that the NOC status changes to "Approved"
