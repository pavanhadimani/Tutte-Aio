"""
Serializers for NOC app with MongoDB support - Updated for College NOC Types
"""
from rest_framework import serializers
from .models import NOCRequest, DepartmentApproval
from accounts.models import Student, Department

class NOCRequestSerializer(serializers.Serializer):
    """Serializer for NOC requests - simplified for Exam Hall Ticket and Document Return"""
    id = serializers.CharField(read_only=True)
    student_usn = serializers.CharField(read_only=True)
    student_name = serializers.CharField(read_only=True)
    purpose = serializers.CharField(max_length=500)
    request_type = serializers.ChoiceField(
        choices=[('exam_hall_ticket', 'Exam Hall Ticket'), ('document_return', 'Document Return')],
        default='exam_hall_ticket'
    )
    urgency = serializers.CharField(max_length=20, default='normal')
    status = serializers.CharField(read_only=True)
    required_by_date = serializers.DateTimeField()
    request_date = serializers.DateTimeField(read_only=True)
      # Common fields
    additional_notes = serializers.CharField(max_length=1000, required=False)
    # Removed the phone_number field since it's not in the model
    
    # Document Return specific field
    return_reason = serializers.CharField(max_length=500, required=False)

    def validate(self, data):
        """Validate that required fields are present based on request type"""
        request_type = data.get('request_type')
        
        if request_type == 'document_return':
            if not data.get('return_reason'):
                raise serializers.ValidationError("return_reason is required for Document Return requests")
        
        return data

class DepartmentApprovalSerializer(serializers.Serializer):
    """Serializer for department approvals"""
    id = serializers.CharField(read_only=True)
    department_name = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    comments = serializers.CharField(max_length=500, required=False)
    updated_at = serializers.DateTimeField(read_only=True)
    approved_by = serializers.CharField(read_only=True)