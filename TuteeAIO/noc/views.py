"""
Simplified MongoDB views for NOC app - Exam Hall Ticket and Document Return only
"""
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import NOCRequest, DepartmentApproval
from accounts.models import Student, Department, User, AuthToken
from accounts.authentication import MongoTokenAuthentication
from bson import ObjectId
from datetime import datetime

def get_user_from_token(request):
    """Helper function to get user from token"""
    auth_header = request.META.get('HTTP_AUTHORIZATION', '')
    if auth_header.startswith('Token '):
        token_key = auth_header.split(' ')[1]
        token = AuthToken.objects(key=token_key).first()
        if token:
            return token.user
    return None

class NOCRequestListView(APIView):
    """List and create NOC requests - simplified"""
    authentication_classes = [MongoTokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """List NOC requests based on user type"""
        user = get_user_from_token(request)
        if not user:
            return Response({"error": "Authentication required"}, status=401)
        
        if user.user_type == 'student':
            student = Student.objects(user_id=user.id).first()
            if not student:
                return Response({"error": "Student profile not found"}, status=404)
            noc_requests = NOCRequest.objects(student_id=student.id).order_by('-request_date')
            
        elif user.user_type == 'department':
            department = Department.objects(user_id=user.id).first()
            if not department:
                return Response({"error": "Department profile not found"}, status=404)
            
            pending_approvals = DepartmentApproval.objects(
                department_id=department.id,
                status='pending'
            )
            noc_request_ids = [approval.noc_request_id for approval in pending_approvals]
            noc_requests = NOCRequest.objects(id__in=noc_request_ids).order_by('-request_date')
            
        elif user.user_type == 'hod':
            department = Department.objects(user_id=user.id).first()
            if not department:
                return Response({"error": "HOD department not found"}, status=404)
            
            branch_code = department.code.replace('HOD_', '') if department.code.startswith('HOD_') else department.code
            
            if branch_code == 'BS':
                students = Student.objects(current_year=1)
            else:
                students = Student.objects(department_code=branch_code, current_year__gt=1)
            
            student_ids = [student.id for student in students]
            noc_requests = NOCRequest.objects(student_id__in=student_ids).order_by('-request_date')
            
        else:
            noc_requests = NOCRequest.objects.order_by('-request_date')
        
        # Simplified response data
        requests_data = []
        for noc in noc_requests:
            student = noc.student
            if student:
                requests_data.append({
                    "id": str(noc.id),
                    "student_usn": student.usn,
                    "student_name": student.name,
                    "purpose": noc.purpose,
                    "request_type": noc.request_type,
                    "status": noc.status,
                    "request_date": noc.request_date,                    "urgency": noc.urgency,
                    "required_by_date": noc.required_by_date,
                    "additional_notes": getattr(noc, 'additional_notes', ''),
                    "return_reason": getattr(noc, 'return_reason', '')
                })
        
        return Response(requests_data)
    
    def post(self, request):
        """Create new NOC request - simplified"""
        user = get_user_from_token(request)
        if not user or user.user_type != 'student':
            return Response({"error": "Student access required"}, status=403)
        
        student = Student.objects(user_id=user.id).first()
        if not student:
            return Response({"error": "Student profile not found"}, status=404)
        
        try:
            noc_data = request.data.copy()
              # Basic fields for simplified NOC
            noc_request = NOCRequest(
                student_id=student.id,
                purpose=noc_data.get('purpose', ''),
                request_type=noc_data.get('request_type', 'exam_hall_ticket'),
                urgency=noc_data.get('urgency', 'normal'),
                required_by_date=noc_data.get('required_by_date'),
                additional_notes=noc_data.get('additional_notes', '')
            )
            
            # Only add return_reason for document_return type
            if noc_data.get('request_type') == 'document_return':
                noc_request.return_reason = noc_data.get('return_reason', '')
            noc_request.save()
            
            # Create department approvals - get standard departments
            # We need 4 standard departments: Exam Cell, Library, Accounts, and the student's HOD
            standard_depts = Department.objects(code__in=['EXAM_CELL', 'LIBRARY', 'ACCOUNTS'])
            
            # Add the student's HOD department (based on student's department code)
            student_dept_code = student.department_code
            hod_code = f"HOD_{student_dept_code}"
            hod_dept = Department.objects(code=hod_code).first()
            
            # Create all department approvals
            for dept in standard_depts:
                approval = DepartmentApproval(
                    noc_request_id=noc_request.id,
                    department_id=dept.id,
                    status='pending'
                )
                approval.save()
                
            # Add HOD approval if found
            if hod_dept:
                approval = DepartmentApproval(
                    noc_request_id=noc_request.id,
                    department_id=hod_dept.id,
                    status='pending'
                )
                approval.save()
            
            return Response({
                "message": "NOC request created successfully",
                "id": str(noc_request.id),
                "request_type": noc_request.request_type
            }, status=201)
            
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class NOCRequestDetailView(APIView):
    """Get specific NOC request - simplified"""
    authentication_classes = [MongoTokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, pk):
        try:
            noc_request = NOCRequest.objects(id=ObjectId(pk)).first()
            if not noc_request:
                return Response({"error": "NOC request not found"}, status=404)
            
            user = get_user_from_token(request)
            
            if user.user_type == 'student':
                student = Student.objects(user_id=user.id).first()
                if not student or noc_request.student_id != student.id:
                    return Response({"error": "Permission denied"}, status=403)
            
            student = noc_request.student
            approvals = DepartmentApproval.objects(noc_request_id=noc_request.id)
            
            approval_data = []
            for approval in approvals:
                dept = approval.department
                approval_data.append({
                    "department": dept.name if dept else "Unknown",
                    "status": approval.status,
                    "comments": approval.comments,
                    "updated_at": approval.updated_at
                })
            
            response_data = {
                "id": str(noc_request.id),
                "student_usn": student.usn if student else "",
                "student_name": student.name if student else "",
                "purpose": noc_request.purpose,
                "request_type": noc_request.request_type,
                "status": noc_request.status,
                "request_date": noc_request.request_date,                "urgency": noc_request.urgency,
                "required_by_date": noc_request.required_by_date,
                "additional_notes": getattr(noc_request, 'additional_notes', ''),
                "return_reason": getattr(noc_request, 'return_reason', ''),
                "approvals": approval_data
            }
            
            return Response(response_data)
            
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class ApproveNOCView(APIView):
    """Approve NOC request"""
    authentication_classes = [MongoTokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, pk):
        return self._handle_approval(request, pk, 'approved')
    
    def _handle_approval(self, request, pk, action_status):
        """Handle approval/rejection logic"""
        user = get_user_from_token(request)
        if not user or user.user_type not in ['department', 'hod']:
            return Response({"error": "Department or HOD access required"}, status=403)
        
        try:
            noc_request = NOCRequest.objects(id=ObjectId(pk)).first()
            if not noc_request:
                return Response({"error": "NOC request not found"}, status=404)
            
            department = Department.objects(user_id=user.id).first()
            if not department:
                return Response({"error": "Department profile not found"}, status=404)
            
            approval = DepartmentApproval.objects(
                noc_request_id=noc_request.id,
                department_id=department.id
            ).first()
            
            if not approval:
                return Response({"error": "No approval record found for this department"}, status=404)
            
            if approval.status != 'pending':
                return Response({"error": "This request has already been processed"}, status=400)
            
            approval.status = action_status
            approval.comments = request.data.get('comments', '')
            approval.approved_by_id = user.id
            approval.save()
            
            all_approvals = DepartmentApproval.objects(noc_request_id=noc_request.id)
            
            if action_status == 'rejected':
                noc_request.status = 'rejected'
            else:
                pending_count = all_approvals.filter(status='pending').count()
                if pending_count == 0:
                    noc_request.status = 'approved'
                else:
                    noc_request.status = 'in_progress'
            
            noc_request.save()
            
            return Response({
                "message": f"NOC request {action_status} successfully",
                "status": noc_request.status
            })
            
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class RejectNOCView(APIView):
    """Reject NOC request"""
    authentication_classes = [MongoTokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, pk):
        approve_view = ApproveNOCView()
        return approve_view._handle_approval(request, pk, 'rejected')

class DepartmentListView(APIView):
    """List all departments"""
    authentication_classes = [MongoTokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        departments = Department.objects.order_by('approval_order')
        departments_data = []
        
        for dept in departments:
            departments_data.append({
                "id": str(dept.id),
                "name": dept.name,
                "code": dept.code,
                "approval_order": dept.approval_order
            })
        
        return Response(departments_data)

class NOCRequestTypesView(APIView):
    """Get available NOC request types - simplified"""
    authentication_classes = [MongoTokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """Return simplified NOC types"""
        noc_types = {
            "exam_hall_ticket": {
                "label": "Exam Hall Ticket",
                "description": "Request for issuing exam hall tickets",
                "required_fields": [
                    {"name": "purpose", "type": "text", "label": "Purpose", "max_length": 500},
                    {"name": "urgency", "type": "select", "label": "Urgency Level"},
                    {"name": "required_by_date", "type": "datetime-local", "label": "Required By Date"},
                ],
                "optional_fields": [
                    {"name": "additional_notes", "type": "textarea", "label": "Additional Notes", "max_length": 1000},
                ]
            },
            "document_return": {
                "label": "Document Return",
                "description": "Request for returning submitted documents",
                "required_fields": [
                    {"name": "purpose", "type": "text", "label": "Purpose", "max_length": 500},
                    {"name": "return_reason", "type": "textarea", "label": "Reason for Document Return", "max_length": 500},
                    {"name": "urgency", "type": "select", "label": "Urgency Level"},
                    {"name": "required_by_date", "type": "datetime-local", "label": "Required By Date"},
                ],
                "optional_fields": [
                    {"name": "additional_notes", "type": "textarea", "label": "Additional Notes", "max_length": 1000},
                ]
            }
        }
        
        return Response({
            "request_types": noc_types,
            "urgency_levels": [
                {"value": "low", "label": "Low"},
                {"value": "normal", "label": "Normal"},
                {"value": "high", "label": "High"},
                {"value": "urgent", "label": "Urgent"}
            ]
        })
