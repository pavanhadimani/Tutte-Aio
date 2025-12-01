"""
MongoDB models using MongoEngine for the NOC application

Models:
    - NOCRequest: Main model for NOC requests
    - DepartmentApproval: Model for tracking department approvals
    
Field notes:
    # Common fields for both types
    additional_notes = fields.StringField(max_length=1000)  # Any additional information
    
    # Dates
    required_by_date = fields.DateTimeField()  # When the student needs the NOC/document
    request_date = fields.DateTimeField(default=datetime.now)
    updated_at = fields.DateTimeField(default=datetime.now)
"""
from mongoengine import Document, EmbeddedDocument, fields
from datetime import datetime
from accounts.models import User, Student, Department

class NOCRequest(Document):
    """NOC Request model using MongoDB"""
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),    ]
    
    REQUEST_TYPE_CHOICES = [
        ('exam_hall_ticket', 'Exam Hall Ticket'),
        ('document_return', 'Document Return'),
    ]
    
    URGENCY_CHOICES = [
        ('low', 'Low'),
        ('normal', 'Normal'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]
    
    student_id = fields.ObjectIdField(required=True)  # Reference to Student
    purpose = fields.StringField(max_length=500, required=True)
    request_type = fields.StringField(max_length=20, choices=REQUEST_TYPE_CHOICES, default='exam_hall_ticket')
    status = fields.StringField(max_length=20, choices=STATUS_CHOICES, default='pending')
    urgency = fields.StringField(max_length=10, choices=URGENCY_CHOICES, default='normal')
      # Document Return specific field
    return_reason = fields.StringField(max_length=500)  # Reason for requesting document return
    
    # Common fields for both types
    additional_notes = fields.StringField(max_length=1000)  # Any additional information    
    # Dates
    required_by_date = fields.DateTimeField()  # When the student needs the NOC/document
    request_date = fields.DateTimeField(default=datetime.now)
    updated_at = fields.DateTimeField(default=datetime.now)  # Add missing updated_at field
    
    # Additional documents/attachments
    supporting_documents = fields.StringField(max_length=1000)  # Description of any supporting documents
    document_upload = fields.FileField()
    
    meta = {
        'collection': 'noc_requests',
        'indexes': ['student_id', 'status', 'request_type', 'request_date', 'urgency', 'required_by_date']
    }
    
    @property
    def student(self):
        """Get the associated student"""
        from accounts.models import Student
        return Student.objects(id=self.student_id).first()
    
    def save(self, *args, **kwargs):
        """Override save to update updated_at"""
        self.updated_at = datetime.now()
        super().save(*args, **kwargs)
    
    def __str__(self):
        student = self.student
        student_name = student.name if student else "Unknown"
        return f"NOC Request by {student_name} - {self.purpose[:50]}"

class DepartmentApproval(Document):
    """Department Approval model using MongoDB"""
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    noc_request_id = fields.ObjectIdField(required=True)  # Reference to NOCRequest
    department_id = fields.ObjectIdField(required=True)  # Reference to Department
    status = fields.StringField(max_length=20, choices=STATUS_CHOICES, default='pending')
    comments = fields.StringField(max_length=1000)
    approved_by_id = fields.ObjectIdField()  # Reference to User who approved/rejected
    created_at = fields.DateTimeField(default=datetime.now)
    updated_at = fields.DateTimeField(default=datetime.now)
    approved_at = fields.DateTimeField()
    
    meta = {
        'collection': 'department_approvals',
        'indexes': ['noc_request_id', 'department_id', 'status', 'created_at']
    }
    
    @property
    def noc_request(self):
        """Get the associated NOC request"""
        return NOCRequest.objects(id=self.noc_request_id).first()
    
    @property
    def department(self):
        """Get the associated department"""
        return Department.objects(id=self.department_id).first()
    
    @property
    def approved_by(self):
        """Get the user who approved/rejected"""
        if self.approved_by_id:
            return User.objects(id=self.approved_by_id).first()
        return None
    
    def save(self, *args, **kwargs):
        """Override save to update timestamps"""
        self.updated_at = datetime.now()
        if self.status in ['approved', 'rejected'] and not self.approved_at:
            self.approved_at = datetime.now()
        super().save(*args, **kwargs)
    
    def __str__(self):
        department = self.department
        dept_name = department.name if department else "Unknown Department"
        return f"{dept_name} - {self.status}"