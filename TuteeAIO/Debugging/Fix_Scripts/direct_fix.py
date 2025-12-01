#!/usr/bin/env python
"""
Direct fix for the student dashboard API issue
"""
import os
import sys
from pymongo import MongoClient
import logging
import traceback
import json
from datetime import datetime

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# MongoDB connection
mongo_uri = os.environ.get('MONGODB_URI', 'mongodb://localhost:27017/tutee_aio_db')
client = MongoClient(mongo_uri)
db = client.get_database()

def fix_api_views():
    """Create a fixed version of the API views file"""
    api_views_path = os.path.join(os.path.dirname(__file__), 'TuteeAIO', 'api_views.py')
    backup_path = api_views_path + '.bak'
    
    # First make a backup
    logger.info(f"Creating backup of api_views.py at {backup_path}")
    with open(api_views_path, 'r', encoding='utf-8') as src_file:
        content = src_file.read()
        with open(backup_path, 'w', encoding='utf-8') as backup_file:
            backup_file.write(content)
    
    logger.info("Updating student_dashboard_api function")
    
    # Look for the function in the content
    student_dashboard_section = """@api_view(['GET'])
@authentication_classes([MongoTokenAuthentication])
@permission_classes([IsAuthenticated])
def student_dashboard_api(request):
    \"\"\"
    API endpoint for student dashboard
    \"\"\"
    user = get_user_from_token(request)
    if not user or user.user_type != 'student':
        return Response({"error": "Student access required"}, status=403)
    
    try:
        student = Student.objects(user_id=user.id).first()
        if not student:
            return Response({"error": "Student profile not found"}, status=404)
        
        noc_requests = NOCRequest.objects(student_id=student.id).order_by('-request_date')"""
    
    fixed_function = """@api_view(['GET'])
@authentication_classes([MongoTokenAuthentication])
@permission_classes([IsAuthenticated])
def student_dashboard_api(request):
    \"\"\"
    API endpoint for student dashboard
    \"\"\"
    user = get_user_from_token(request)
    if not user or user.user_type != 'student':
        return Response({"error": "Student access required"}, status=403)
    
    try:
        student = Student.objects(user_id=user.id).first()
        if not student:
            return Response({"error": "Student profile not found"}, status=404)
        
        # Make sure we have the student's join year (for batch_year property)
        if not hasattr(student, 'join_year'):
            try:
                # Extract from USN (format: 1CI22CS001 -> 2022)
                usn_year = "20" + student.usn[3:5]
                student.join_year = int(usn_year)
                student.save()
            except Exception as e:
                # If extraction fails, use a safe default
                student.join_year = 2022
                student.save()
        
        # Get NOC requests
        noc_requests = NOCRequest.objects(student_id=student.id).order_by('-request_date')"""

    # Update the file
    with open(api_views_path, 'r', encoding='utf-8') as file:
        content = file.read()
    
    if student_dashboard_section in content:
        new_content = content.replace(student_dashboard_section, fixed_function)
        
        with open(api_views_path, 'w', encoding='utf-8') as file:
            file.write(new_content)
        
        logger.info("Successfully updated api_views.py")
        return True
    else:
        logger.error("Could not find the student_dashboard_api function in api_views.py")
        return False

def check_student_model():
    """Check student model implementation"""
    students = db.students.find()
    for student in students:
        logger.info(f"Student: {student.get('usn', 'Unknown')}")
        
        # Print relevant fields
        usn = student.get('usn', 'Unknown')
        join_year = student.get('join_year')
        user_id = student.get('user_id')
        
        logger.info(f"  - USN: {usn}")
        logger.info(f"  - join_year: {join_year}")
        
        # Extract year from USN
        try:
            usn_year = "20" + usn[3:5]  # Format like "1CI22CS001" -> "2022"
            logger.info(f"  - Year from USN: {usn_year}")
        except:
            logger.info("  - Could not extract year from USN")
            
        # If join_year is missing, add it
        if join_year is None:
            try:
                # Extract from USN
                year_from_usn = int("20" + usn[3:5])
                db.students.update_one(
                    {"_id": student["_id"]},
                    {"$set": {"join_year": year_from_usn}}
                )
                logger.info(f"  - Added join_year: {year_from_usn}")
            except Exception as e:
                logger.error(f"  - Failed to add join_year: {str(e)}")

if __name__ == "__main__":
    logger.info("Starting direct database fix")
    
    try:
        # Check the MongoDB connection
        client.server_info()
        logger.info("MongoDB connection successful")
        
        # Check and fix student model
        check_student_model()
        
        # Fix API views
        fix_api_views()
        
        logger.info("Fix completed successfully")
    except Exception as e:
        logger.error(f"Error during fix: {str(e)}")
        traceback.print_exc()
