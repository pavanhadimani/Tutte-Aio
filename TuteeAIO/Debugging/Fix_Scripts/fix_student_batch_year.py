#!/usr/bin/env python
"""
Script to fix missing batch_year attribute in Student documents
"""
import os
import django
import logging
from datetime import datetime

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TuteeAIO.settings')
django.setup()

from accounts.models import Student

def fix_students():
    """Fix students with missing batch_year attribute"""
    logger.info("Checking for students with missing batch_year field...")
    
    students = Student.objects()
    count = 0
    fixed = 0
    
    for student in students:
        count += 1
        # Check if batch_year is available as a property
        try:
            batch_year = student.batch_year
            logger.info(f"Student {student.usn}: batch_year exists as property: {batch_year}")
            continue
        except AttributeError:
            logger.warning(f"Student {student.usn}: batch_year not available as property")
            
        # Try to extract year from USN
        try:
            # Format like "1CI22CS001" -> "22" -> "2022"
            usn_year = "20" + student.usn[3:5]  
            batch_year = int(usn_year)
            logger.info(f"Student {student.usn}: Extracted year {batch_year} from USN")
            
            # Add join_year field to student document
            student.join_year = batch_year
            student.save()
            fixed += 1
            logger.info(f"Fixed student {student.usn} by adding join_year: {batch_year}")
        except Exception as e:
            logger.error(f"Error fixing student {student.usn}: {str(e)}")
    
    logger.info(f"Processed {count} students, fixed {fixed}")
    
    # Verify fix
    for student in Student.objects():
        try:
            batch_year = student.batch_year
            logger.info(f"Student {student.usn}: batch_year = {batch_year}")
        except:
            logger.error(f"Student {student.usn}: batch_year still missing")

if __name__ == "__main__":
    fix_students()
