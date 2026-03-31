#!/usr/bin/env python3
"""
CivicVoice Backend API Testing Suite
Tests all backend endpoints for the complaint escalation system
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class CivicVoiceAPITester:
    def __init__(self, base_url: str = "https://fixmyworld-ai.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}: PASSED")
        else:
            print(f"❌ {name}: FAILED - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "response_data": response_data
        })

    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    expected_status: int = 200, auth_required: bool = False) -> tuple:
        """Make HTTP request and return success status and response"""
        url = f"{self.api_url}/{endpoint.lstrip('/')}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        try:
            if method.upper() == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method.upper() == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method.upper() == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}

            success = response.status_code == expected_status
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text}
            
            return success, response_data
            
        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}

    def test_root_endpoint(self):
        """Test GET /api/ returns message"""
        success, data = self.make_request('GET', '/')
        if success and isinstance(data, dict) and 'message' in data:
            self.log_test("Root API endpoint", True, f"Message: {data['message']}")
        else:
            self.log_test("Root API endpoint", False, f"Expected message field, got: {data}")

    def test_stats_endpoint(self):
        """Test GET /api/stats returns complaint statistics"""
        success, data = self.make_request('GET', '/stats')
        expected_fields = ['total', 'sent', 'pending', 'escalated', 'resolved']
        
        if success and isinstance(data, dict):
            missing_fields = [f for f in expected_fields if f not in data]
            if not missing_fields:
                self.log_test("Stats endpoint", True, f"Stats: {data}")
            else:
                self.log_test("Stats endpoint", False, f"Missing fields: {missing_fields}")
        else:
            self.log_test("Stats endpoint", False, f"Invalid response: {data}")

    def test_authorities_endpoint(self):
        """Test GET /api/authorities returns 8 authority categories"""
        success, data = self.make_request('GET', '/authorities')
        
        if success and isinstance(data, dict) and 'authorities' in data:
            authorities = data['authorities']
            if len(authorities) == 8:
                categories = list(authorities.keys())
                self.log_test("Authorities endpoint", True, f"8 categories: {categories}")
            else:
                self.log_test("Authorities endpoint", False, f"Expected 8 authorities, got {len(authorities)}")
        else:
            self.log_test("Authorities endpoint", False, f"Invalid response: {data}")

    def test_user_registration(self):
        """Test POST /api/auth/register creates new user"""
        test_user_data = {
            "name": f"Test User {datetime.now().strftime('%H%M%S')}",
            "email": f"test_{datetime.now().strftime('%H%M%S')}@example.com",
            "password": "TestPass123!"
        }
        
        success, data = self.make_request('POST', '/auth/register', test_user_data, 200)
        
        if success and isinstance(data, dict) and 'access_token' in data and 'user' in data:
            self.token = data['access_token']
            self.user_id = data['user']['id']
            self.log_test("User registration", True, f"User created: {data['user']['email']}")
        else:
            self.log_test("User registration", False, f"Registration failed: {data}")

    def test_admin_login(self):
        """Test POST /api/auth/login with admin credentials"""
        admin_data = {
            "email": "rmarulbabu@gmail.com",
            "password": "Admin@123"
        }
        
        success, data = self.make_request('POST', '/auth/login', admin_data, 200)
        
        if success and isinstance(data, dict) and 'access_token' in data and 'user' in data:
            # Store admin token for further tests
            admin_token = data['access_token']
            self.log_test("Admin login", True, f"Admin logged in: {data['user']['email']}")
            return admin_token
        else:
            self.log_test("Admin login", False, f"Login failed: {data}")
            return None

    def test_auth_me(self):
        """Test GET /api/auth/me with valid token"""
        if not self.token:
            self.log_test("Auth me endpoint", False, "No token available")
            return
            
        success, data = self.make_request('GET', '/auth/me', auth_required=True)
        
        if success and isinstance(data, dict) and 'user' in data:
            user = data['user']
            expected_fields = ['id', 'name', 'email', 'role']
            missing_fields = [f for f in expected_fields if f not in user]
            
            if not missing_fields:
                self.log_test("Auth me endpoint", True, f"User info: {user['email']}")
            else:
                self.log_test("Auth me endpoint", False, f"Missing user fields: {missing_fields}")
        else:
            self.log_test("Auth me endpoint", False, f"Invalid response: {data}")

    def test_auth_logout(self):
        """Test POST /api/auth/logout"""
        success, data = self.make_request('POST', '/auth/logout', auth_required=True)
        
        if success and isinstance(data, dict) and 'message' in data:
            self.log_test("Auth logout", True, f"Logout message: {data['message']}")
        else:
            self.log_test("Auth logout", False, f"Logout failed: {data}")

    def test_complaint_creation(self):
        """Test POST /api/complaint creates complaint with AI letter"""
        if not self.token:
            self.log_test("Complaint creation", False, "No token available")
            return None
            
        complaint_data = {
            "category": "road",
            "location": "Test Street, Chennai",
            "description": "Pothole causing traffic issues and vehicle damage",
            "latitude": 13.08,
            "longitude": 80.27,
            "address": "Test Street, Chennai, Tamil Nadu"
        }
        
        print("⏳ Creating complaint (AI generation may take a few seconds)...")
        success, data = self.make_request('POST', '/complaint', complaint_data, 200, auth_required=True)
        
        if success and isinstance(data, dict):
            required_fields = ['id', 'ai_letter', 'authority', 'status', 'timeline']
            missing_fields = [f for f in required_fields if f not in data]
            
            if not missing_fields:
                complaint_id = data['id']
                self.log_test("Complaint creation", True, f"Complaint created: {complaint_id}")
                return complaint_id
            else:
                self.log_test("Complaint creation", False, f"Missing fields: {missing_fields}")
        else:
            self.log_test("Complaint creation", False, f"Creation failed: {data}")
        
        return None

    def test_complaints_list(self):
        """Test GET /api/complaints lists complaints"""
        success, data = self.make_request('GET', '/complaints')
        
        if success and isinstance(data, dict) and 'complaints' in data:
            complaints = data['complaints']
            self.log_test("Complaints list", True, f"Found {len(complaints)} complaints")
        else:
            self.log_test("Complaints list", False, f"Invalid response: {data}")

    def test_complaint_detail(self, complaint_id: str):
        """Test GET /api/complaint/{id} returns complaint detail"""
        if not complaint_id:
            self.log_test("Complaint detail", False, "No complaint ID available")
            return
            
        success, data = self.make_request('GET', f'/complaint/{complaint_id}')
        
        if success and isinstance(data, dict):
            required_fields = ['id', 'ai_letter', 'authority', 'timeline']
            missing_fields = [f for f in required_fields if f not in data]
            
            if not missing_fields:
                self.log_test("Complaint detail", True, f"Complaint details retrieved: {data['id']}")
            else:
                self.log_test("Complaint detail", False, f"Missing fields: {missing_fields}")
        else:
            self.log_test("Complaint detail", False, f"Detail retrieval failed: {data}")

    def test_complaint_escalation(self, complaint_id: str):
        """Test PATCH /api/complaint/{id}/escalate"""
        if not complaint_id or not self.token:
            self.log_test("Complaint escalation", False, "No complaint ID or token available")
            return
            
        success, data = self.make_request('PATCH', f'/complaint/{complaint_id}/escalate', 
                                        auth_required=True)
        
        if success and isinstance(data, dict) and 'escalation_level' in data:
            level = data['escalation_level']
            self.log_test("Complaint escalation", True, f"Escalated to level {level}")
        else:
            self.log_test("Complaint escalation", False, f"Escalation failed: {data}")

    def test_complaint_resolution(self, complaint_id: str):
        """Test PATCH /api/complaint/{id}/resolve"""
        if not complaint_id or not self.token:
            self.log_test("Complaint resolution", False, "No complaint ID or token available")
            return
            
        success, data = self.make_request('PATCH', f'/complaint/{complaint_id}/resolve', 
                                        auth_required=True)
        
        if success and isinstance(data, dict) and data.get('status') == 'resolved':
            self.log_test("Complaint resolution", True, f"Complaint resolved: {data['id']}")
        else:
            self.log_test("Complaint resolution", False, f"Resolution failed: {data}")

    def test_reverse_geocode(self):
        """Test GET /api/reverse-geocode with coordinates"""
        success, data = self.make_request('GET', '/reverse-geocode?lat=13.08&lng=80.27')
        
        if success and isinstance(data, dict) and 'address' in data:
            address = data['address']
            self.log_test("Reverse geocode", True, f"Address: {address}")
        else:
            self.log_test("Reverse geocode", False, f"Geocoding failed: {data}")

    def test_generate_complaint_endpoint(self):
        """Test POST /api/generate-complaint requires auth and processes image"""
        if not self.token:
            self.log_test("Generate complaint endpoint (no auth)", False, "No token available")
            return
            
        # Test with a simple base64 JPEG image (1x1 pixel)
        test_image_data = {
            "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A8A",
            "language": "en",
            "category": "road",
            "location": "Test Location"
        }
        
        print("⏳ Testing AI complaint generation (may take a few seconds)...")
        success, data = self.make_request('POST', '/generate-complaint', test_image_data, 200, auth_required=True)
        
        if success and isinstance(data, dict):
            required_fields = ['title', 'description']
            missing_fields = [f for f in required_fields if f not in data]
            
            if not missing_fields:
                self.log_test("Generate complaint endpoint", True, f"AI generated: {data['title'][:50]}...")
            else:
                self.log_test("Generate complaint endpoint", False, f"Missing fields: {missing_fields}")
        else:
            # Check if it's an AI service configuration issue
            if isinstance(data, dict) and 'detail' in data and 'AI analysis failed' in data['detail']:
                self.log_test("Generate complaint endpoint", False, f"AI service issue (may need proper LLM key): {data['detail'][:100]}...")
            else:
                self.log_test("Generate complaint endpoint", False, f"Generation failed: {data}")

    def test_generate_complaint_no_auth(self):
        """Test POST /api/generate-complaint without auth returns 401"""
        test_image_data = {
            "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/8A8A",
            "language": "en"
        }
        
        success, data = self.make_request('POST', '/generate-complaint', test_image_data, 401, auth_required=False)
        
        if success:
            self.log_test("Generate complaint endpoint (no auth)", True, "Correctly requires authentication")
        else:
            self.log_test("Generate complaint endpoint (no auth)", False, f"Should return 401, got: {data}")

    def run_all_tests(self):
        """Run complete test suite"""
        print("🚀 Starting CivicVoice Backend API Tests")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Basic endpoints
        self.test_root_endpoint()
        self.test_stats_endpoint()
        self.test_authorities_endpoint()
        self.test_reverse_geocode()
        
        # Authentication tests
        self.test_user_registration()
        admin_token = self.test_admin_login()
        self.test_auth_me()
        
        # AI generation tests (requires auth)
        self.test_generate_complaint_no_auth()
        self.test_generate_complaint_endpoint()
        
        self.test_auth_logout()
        
        # Complaint workflow tests
        complaint_id = self.test_complaint_creation()
        self.test_complaints_list()
        
        if complaint_id:
            self.test_complaint_detail(complaint_id)
            self.test_complaint_escalation(complaint_id)
            self.test_complaint_resolution(complaint_id)
        
        # Print summary
        print("=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            failed_tests = [r for r in self.test_results if not r['success']]
            print(f"❌ {len(failed_tests)} tests failed:")
            for test in failed_tests:
                print(f"   - {test['test']}: {test['details']}")
            return 1

def main():
    """Main test runner"""
    tester = CivicVoiceAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())