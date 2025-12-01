from django.http import JsonResponse
from django.views import View
from django.shortcuts import render
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from accounts.authentication import MongoTokenAuthentication
from accounts.models import User, Student, Department
from noc.models import NOCRequest, DepartmentApproval
from bson import ObjectId

class APIOverviewView(View):
    """
    Simple view to provide API documentation and overview
    """
    def get(self, request):
        # Check if request accepts HTML (browser) or JSON (API client)
        if 'text/html' in request.META.get('HTTP_ACCEPT', ''):
            return render(request, 'home.html')
        
        api_info = {
            "message": "Welcome to TuteeAIO - Student NOC Request System API (MongoDB)",
            "version": "2.0.0",
            "database": "MongoDB",
            "endpoints": {
                "authentication": {
                    "register": "/api/auth/register/",
                    "generate_otp": "/api/auth/generate-otp/",
                    "verify_otp": "/api/auth/verify-otp/",
                    "login": "/api/auth/login/",
                    "logout": "/api/auth/logout/",
                    "profile": "/api/auth/profile/"
                },                "noc_requests": {
                    "list_create": "/api/noc/requests/",
                    "detail": "/api/noc/requests/{id}/",
                    "approve": "/api/noc/requests/{id}/approve/",
                    "reject": "/api/noc/requests/{id}/reject/",
                    "request_types": "/api/noc/request-types/"
                },
                "departments": {
                    "list": "/api/noc/departments/"
                },
                "dashboards": {
                    "student": "/api/dashboard/student/",
                    "department": "/api/dashboard/department/",
                    "hod": "/api/dashboard/hod/"
                }
            },
            "authentication_required": "Token-based authentication required for most endpoints",            "user_types": ["student", "department", "hod", "admin"],            "noc_types": [
                {
                    "type": "exam_hall_ticket",
                    "label": "Exam Hall Ticket", 
                    "description": "For issuing exam hall tickets - only basic request info needed",
                    "required_fields": ["purpose", "urgency", "required_by_date"],
                    "optional_fields": ["additional_notes"]
                },
                {
                    "type": "document_return",
                    "label": "Document Return",
                    "description": "For requesting submitted documents to be returned",
                    "required_fields": ["purpose", "return_reason", "urgency", "required_by_date"],
                    "optional_fields": ["additional_notes"]
                }
            ],
            "workflow": [
                "1. Student registers with USN and college email",
                "2. Student verifies email with OTP",
                "3. Student logs in and creates NOC request",
                "4. Request goes through department approvals (Exam Cell, Library, Accounts, HOD)",
                "5. Each department can approve or reject with comments",
                "6. Final status: approved/rejected"
            ]
        }
        return JsonResponse(api_info)

def get_user_from_token(request):
    """Helper function to get user from token"""
    auth_header = request.META.get('HTTP_AUTHORIZATION', '')
    if auth_header.startswith('Token '):
        from accounts.models import AuthToken
        token_key = auth_header.split(' ')[1]
        token = AuthToken.objects(key=token_key).first()
        if token:
            return token.user
    return None

@api_view(['GET'])
@authentication_classes([MongoTokenAuthentication])
@permission_classes([IsAuthenticated])
def student_dashboard_api(request):
    """
    API endpoint for student dashboard
    """
    user = request.user  # Use request.user instead of get_user_from_token
    if not user or user.user_type != 'student':
        return Response({"error": "Student access required"}, status=403)
    try:
        student = Student.objects(user_id=user.id).first()
        if not student:
            return Response({"error": "Student profile not found"}, status=404)
        
        # Only include fields defined in the model to prevent FieldDoesNotExist errors
        noc_requests = NOCRequest.objects(student_id=student.id).only(
            'id', 'student_id', 'purpose', 'request_type', 'status', 
            'urgency', 'request_date', 'required_by_date', 'additional_notes',
            'return_reason', 'updated_at'
        ).order_by('-request_date')        # Debug missing attribute
        if not hasattr(student, 'batch_year'):
            import logging
            logger = logging.getLogger(__name__)
            logger.error("Student object doesn't have batch_year attribute")
            # Extract year from USN as fallback
            try:
                usn_year = "20" + student.usn[3:5]  # Format like "1CI22CS001" -> "2022"
                batch_year = int(usn_year)
                logger.debug(f"Using extracted year from USN: {batch_year}")
            except Exception as ex:
                batch_year = 2022  # Hardcoded fallback
                logger.debug(f"Error extracting batch year: {str(ex)}")
                logger.debug(f"Using hardcoded fallback year: {batch_year}")
        else:
            batch_year = student.batch_year
        
        dashboard_data = {
            "student_info": {
                "usn": student.usn,
                "name": student.name,
                "department": student.department_code,
                "batch_year": batch_year,
                "current_year": student.current_year
            },
            "noc_requests": []        }
        
        for noc in noc_requests:
            approvals = DepartmentApproval.objects(noc_request_id=noc.id).only(
                'id', 'noc_request_id', 'department_id', 'status', 'comments', 
                'approved_by_id', 'created_at', 'updated_at', 'approved_at'
            ).order_by('department.approval_order')
            approval_status = []
            for approval in approvals:
                dept = approval.department
                approval_status.append({
                    "department": dept.name if dept else "Unknown",
                    "status": approval.status,
                    "comments": approval.comments
                })
            dashboard_data["noc_requests"].append({
                "id": str(noc.id),
                "purpose": noc.purpose,
                "request_type": noc.request_type,
                "status": noc.status,
                "urgency": noc.urgency,
                "request_date": noc.request_date,                "required_by_date": noc.required_by_date,
                "additional_notes": getattr(noc, 'additional_notes', ''),
                "return_reason": getattr(noc, 'return_reason', ''),                "approvals": approval_status
            })
        
        return Response(dashboard_data)
        
    except Exception as e:
        import logging
        import traceback
        logger = logging.getLogger(__name__)
        logger.error(f"Student dashboard error: {str(e)}")
        logger.error(traceback.format_exc())
        return Response({"error": str(e)}, status=500)

class DepartmentDashboardAPIView(APIView):
    authentication_classes = [MongoTokenAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """
        API endpoint for department dashboard
        """
        user = request.user
        if not user or user.user_type != 'department':
            return Response({"error": "Department access required"}, status=403)
        
        try:        
            department = Department.objects(user_id=user.id).first()
            if not department:
                return Response({"error": "Department profile not found"}, status=404)
            
            # Only include fields defined in the model to prevent FieldDoesNotExist errors
            pending_approvals = DepartmentApproval.objects(
                department_id=department.id,
                status='pending'
            ).only('id', 'noc_request_id', 'department_id', 'status', 
                  'comments', 'approved_by_id', 'created_at', 'updated_at', 'approved_at')
            
            # Get statistics
            total_requests = pending_approvals.count()
            
            dashboard_data = {
                "department_info": {
                    "name": department.name,
                    "code": department.code,
                    "approval_order": department.approval_order
                },
                "total_requests": total_requests,
                "pending_requests": total_requests,
                "approved_requests": 0,  # Department only sees pending requests
                "rejected_requests": 0,  # Department only sees pending requests
                "noc_requests": []  # Changed from pending_requests to noc_requests
            }
            
            for approval in pending_approvals:
                noc = approval.noc_request
                if noc:
                    student = noc.student
                    
                    # Get all approvals for this NOC to show approval status
                    all_approvals = DepartmentApproval.objects(noc_request_id=noc.id)
                    approval_list = []
                    for appr in all_approvals:
                        dept = appr.department
                        approval_list.append({
                            "department": dept.name if dept else "Unknown",
                            "status": appr.status,
                            "comments": appr.comments,
                            "approved_at": appr.approved_at
                        })
                    
                    dashboard_data["noc_requests"].append({
                        "id": str(noc.id),  # Changed from noc_id to id
                        "student_usn": student.usn if student else "Unknown",
                        "student_name": student.name if student else "Unknown",
                        "student_department": student.department_code if student else "Unknown",
                        "student_batch": getattr(student, 'batch_year', 'Unknown') if student else "Unknown",
                        "purpose": noc.purpose,
                        "request_type": noc.request_type,
                        "urgency": getattr(noc, 'urgency', 'normal'),
                        "required_by_date": getattr(noc, 'required_by_date', None),
                        "request_date": noc.request_date,
                        "approval_status": noc.status,  # Changed from current_status to approval_status
                        "reason": noc.purpose,  # Added reason field
                        "return_reason": getattr(noc, 'return_reason', ''),
                        "additional_notes": getattr(noc, 'additional_notes', ''),
                        "approvals": approval_list  # Added approvals list
                    })
            
            return Response(dashboard_data)
            
        except Exception as e:
            import logging
            import traceback
            logger = logging.getLogger(__name__)
            logger.error(f"Department dashboard error: {str(e)}")
            logger.error(traceback.format_exc())
            return Response({"error": str(e)}, status=500)

# Keep the old function for backwards compatibility but make it use the class-based view
department_dashboard_api = DepartmentDashboardAPIView.as_view()

@api_view(['GET'])
@authentication_classes([MongoTokenAuthentication])
@permission_classes([IsAuthenticated])
def hod_dashboard(request):
    """
    Dashboard for HODs to view and manage NOC requests for their branch
    """
    user = request.user  # Use request.user instead of get_user_from_token
    if not user or user.user_type != 'hod':
        return Response({"error": "HOD access required"}, status=403)
    
    try:        # Get HOD's department
        hod_department = Department.objects(user_id=user.id).first()
        if not hod_department:
            return Response({"error": "HOD department profile not found"}, status=404)
        
        # Extract department code from HOD code (e.g., HOD_CS -> CS)
        branch_code = hod_department.code.replace('HOD_', '') if hod_department.code.startswith('HOD_') else hod_department.code
        
        # All HODs now only see students from their department
        # Note: BS department HOD sees all first year students as they don't have a specific department yet
        if branch_code == 'BS':
            # BS HOD handles all first-year students regardless of their department
            students = Student.objects(current_year=1)
        else:
            # Other HODs handle students from their specific department (all years)
            students = Student.objects(department_code=branch_code)
        
        
        # Get student IDs
        student_ids = [student.id for student in students]
          # Get NOC requests for these students with only defined fields to prevent errors
        noc_requests = NOCRequest.objects(
            student_id__in=student_ids,
            status__in=['pending', 'in_progress', 'approved', 'rejected']
        ).only(
            'id', 'student_id', 'purpose', 'request_type', 'status', 
            'urgency', 'request_date', 'required_by_date', 'additional_notes',
            'return_reason', 'updated_at'
        ).order_by('-request_date')
        
        # Get statistics
        total_requests = noc_requests.count()
        pending_requests = noc_requests.filter(status='pending').count()
        approved_requests = noc_requests.filter(status='approved').count()
        rejected_requests = noc_requests.filter(status='rejected').count()
        
        # Format requests data
        requests_data = []
        for noc in noc_requests:
            student = noc.student
            if student:
                approvals = DepartmentApproval.objects(noc_request_id=noc.id)
                approval_list = []
                for approval in approvals:
                    dept = approval.department
                    approval_list.append({
                        "department": dept.name if dept else "Unknown",
                        "status": approval.status,
                        "comments": approval.comments,
                        "approved_at": approval.approved_at
                    })
                
                requests_data.append({
                    "id": str(noc.id),
                    "student_usn": student.usn,
                    "student_name": student.name,
                    "student_department": student.department_code,
                    "student_year": student.current_year,
                    "request_type": getattr(noc, 'request_type', 'exam_hall_ticket'),
                    "purpose": noc.purpose,
                    "request_date": noc.request_date,
                    "required_by_date": getattr(noc, 'required_by_date', None),
                    "approval_status": noc.status,
                    "urgency": getattr(noc, 'urgency', 'normal'),                    "return_reason": getattr(noc, 'return_reason', ''),
                    "additional_notes": getattr(noc, 'additional_notes', ''),
                    "approvals": approval_list
                })
        
        dashboard_data = {
            "hod_info": {
                "name": hod_department.name,
                "branch": branch_code,
                "branch_name": {
                    'CS': 'Computer Science',
                    'CY': 'Cyber Security', 
                    'EC': 'Electronics & Communication',
                    'ME': 'Mechanical Engineering',
                    'BS': 'Basic Sciences'
                }.get(branch_code, branch_code)
            },
            "total_requests": total_requests,
            "pending_requests": pending_requests,
            "approved_requests": approved_requests,            "rejected_requests": rejected_requests,
            "noc_requests": requests_data
        }
        
        return Response(dashboard_data)
        
    except Exception as e:
        import logging
        import traceback
        logger = logging.getLogger(__name__)
        logger.error(f"HOD dashboard error: {str(e)}")
        logger.error(traceback.format_exc())
        return Response({"error": str(e)}, status=500)
