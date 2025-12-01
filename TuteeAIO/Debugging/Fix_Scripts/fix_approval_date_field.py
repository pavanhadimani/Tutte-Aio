#!/usr/bin/env python
"""
Fix approval_date field issue in DepartmentApproval documents
"""
import os
import sys
import django

# Add the project directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TuteeAIO.settings')
django.setup()

from pymongo import MongoClient
from django.conf import settings
import pymongo

def fix_approval_date_fields():
    """Fix approval_date field in DepartmentApproval documents"""
    # Connect to MongoDB directly
    client = MongoClient("mongodb://localhost:27017/")
    db = client["tutee_aio_db"]
    
    # Get the department_approvals collection
    approvals_collection = db.department_approvals
    
    print("🔍 Checking for documents with 'approval_date' field...")
    
    # Find documents with approval_date field
    docs_with_approval_date = list(approvals_collection.find({"approval_date": {"$exists": True}}))
    
    if docs_with_approval_date:
        print(f"Found {len(docs_with_approval_date)} documents with 'approval_date' field")
        
        for doc in docs_with_approval_date:
            print(f"  Document ID: {doc['_id']}")
            print(f"  Current approval_date: {doc.get('approval_date')}")
            print(f"  Current approved_at: {doc.get('approved_at')}")
            
            # Update the document: rename approval_date to approved_at if approved_at doesn't exist
            update_doc = {}
            if 'approved_at' not in doc and 'approval_date' in doc:
                update_doc['approved_at'] = doc['approval_date']
            
            # Remove the approval_date field
            result = approvals_collection.update_one(
                {"_id": doc['_id']},
                {
                    "$unset": {"approval_date": ""},
                    "$set": update_doc
                }
            )
            
            if result.modified_count > 0:
                print(f"  ✅ Fixed document {doc['_id']}")
            else:
                print(f"  ❌ Failed to fix document {doc['_id']}")
    else:
        print("✅ No documents found with 'approval_date' field")
    
    # Check for any other problematic fields
    print("\n🔍 Checking for other non-standard fields...")
    
    # Get all unique field names in the collection
    pipeline = [
        {"$project": {"arrayofkeyvalue": {"$objectToArray": "$$ROOT"}}},
        {"$unwind": "$arrayofkeyvalue"},
        {"$group": {"_id": None, "allkeys": {"$addToSet": "$arrayofkeyvalue.k"}}}
    ]
    
    result = list(approvals_collection.aggregate(pipeline))
    if result:
        all_fields = result[0]['allkeys']
        expected_fields = {
            '_id', 'noc_request_id', 'department_id', 'status', 'comments',
            'approved_by_id', 'created_at', 'updated_at', 'approved_at'
        }
        
        unexpected_fields = set(all_fields) - expected_fields
        if unexpected_fields:
            print(f"Found unexpected fields: {unexpected_fields}")
            
            # Count documents with each unexpected field
            for field in unexpected_fields:
                count = approvals_collection.count_documents({field: {"$exists": True}})
                print(f"  - '{field}': {count} documents")
                
                # Optionally remove these fields
                if field in ['approval_date', 'last_updated', 'department_approvals']:
                    print(f"    Removing '{field}' from all documents...")
                    result = approvals_collection.update_many(
                        {field: {"$exists": True}},
                        {"$unset": {field: ""}}
                    )
                    print(f"    ✅ Removed '{field}' from {result.modified_count} documents")
        else:
            print("✅ All fields are as expected")
    
    client.close()
    print("\n✅ Cleanup completed!")

if __name__ == "__main__":
    fix_approval_date_fields()
