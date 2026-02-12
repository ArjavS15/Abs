import requests
import sys
import json
from datetime import datetime
import tempfile
import os

class PlegiAiAPITester:
    def __init__(self, base_url="https://plegi-verify.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.user_id = None

    def log(self, message):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint.lstrip('/')}"
        headers = {}
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        # Don't set Content-Type for FormData
        if not files and data and not isinstance(data, dict):
            headers['Content-Type'] = 'application/json'

        self.tests_run += 1
        self.log(f"🔍 Testing {name}...")
        self.log(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, headers=headers, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ PASSED - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                self.log(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                try:
                    error_details = response.json()
                    self.log(f"   Error details: {error_details}")
                except:
                    self.log(f"   Error text: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log(f"❌ FAILED - Exception: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "/", 200)

    def test_register(self, email, password, full_name):
        """Test user registration"""
        success, response = self.run_test(
            "User Registration",
            "POST",
            "/auth/register",
            201,
            data={"email": email, "password": password, "full_name": full_name}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response.get('user', {}).get('id')
            self.log(f"   Token acquired: {self.token[:20]}...")
            return True
        return False

    def test_login(self, email, password):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "/auth/login",
            200,
            data={"email": email, "password": password}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response.get('user', {}).get('id')
            self.log(f"   Token acquired: {self.token[:20]}...")
            return True
        return False

    def test_text_analysis(self):
        """Test text analysis endpoint"""
        test_text = "This is a sample text for AI detection analysis. It contains various patterns that could be analyzed for AI generation detection."
        
        # Send as form data, not JSON
        form_data = {
            'type': 'text',
            'data': test_text
        }
        
        # Use requests directly for form data
        url = f"{self.api_url}/analyze"
        headers = {}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        self.tests_run += 1
        self.log(f"🔍 Testing Text Analysis...")
        self.log(f"   URL: {url}")
        
        try:
            response = requests.post(url, data=form_data, headers=headers, timeout=30)
            success = response.status_code == 200
            if success:
                self.tests_passed += 1
                self.log(f"✅ PASSED - Status: {response.status_code}")
                try:
                    response_data = response.json()
                except:
                    self.log(f"❌ Invalid JSON response")
                    return False
            else:
                self.log(f"❌ FAILED - Expected 200, got {response.status_code}")
                try:
                    error_details = response.json()
                    self.log(f"   Error details: {error_details}")
                except:
                    self.log(f"   Error text: {response.text[:200]}")
                return False
        except Exception as e:
            self.log(f"❌ FAILED - Exception: {str(e)}")
            return False
        
        
        if success:
            required_fields = ['prediction', 'confidence', 'type', 'id', 'timestamp']
            for field in required_fields:
                if field not in response_data:
                    self.log(f"   ❌ Missing field: {field}")
                    return False
            
            if response_data['type'] != 'text':
                self.log(f"   ❌ Wrong type: expected 'text', got '{response_data['type']}'")
                return False
                
            if not (0 <= response_data['confidence'] <= 100):
                self.log(f"   ❌ Invalid confidence: {response_data['confidence']}")
                return False
                
            if response_data['prediction'] not in ['AI Generated', 'Human Written', 'Mixed']:
                self.log(f"   ❌ Invalid prediction: {response_data['prediction']}")
                return False
                
            self.log(f"   ✓ Prediction: {response_data['prediction']}")
            self.log(f"   ✓ Confidence: {response_data['confidence']}%")
            return True
        return False

    def test_image_analysis(self):
        """Test image analysis endpoint"""
        # Create a minimal test image file
        with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as tmp_file:
            # Write minimal JPEG header
            tmp_file.write(b'\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x01\x00H\x00H\x00\x00\xff\xdb\x00C\x00\x08\x06\x06\x07\x06\x05\x08\x07\x07\x07\t\t\x08\n\x0c\x14\r\x0c\x0b\x0b\x0c\x19\x12\x13\x0f')
            tmp_file_path = tmp_file.name

        try:
            with open(tmp_file_path, 'rb') as f:
                files = {'file': ('test.jpg', f, 'image/jpeg')}
                form_data = {'type': 'image'}
                
                success, response = self.run_test(
                    "Image Analysis",
                    "POST",
                    "/analyze",
                    200,
                    data=form_data,
                    files=files
                )
                
                if success and response.get('type') == 'image':
                    self.log(f"   ✓ Prediction: {response['prediction']}")
                    self.log(f"   ✓ Confidence: {response['confidence']}%")
                    return True
        finally:
            os.unlink(tmp_file_path)
        
        return False

    def test_video_analysis(self):
        """Test video analysis endpoint"""
        # Create a minimal test video file
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as tmp_file:
            # Write minimal MP4 header
            tmp_file.write(b'\x00\x00\x00 ftypmp42\x00\x00\x00\x00mp42isom')
            tmp_file_path = tmp_file.name

        try:
            with open(tmp_file_path, 'rb') as f:
                files = {'file': ('test.mp4', f, 'video/mp4')}
                form_data = {'type': 'video'}
                
                success, response = self.run_test(
                    "Video Analysis",
                    "POST",
                    "/analyze",
                    200,
                    data=form_data,
                    files=files
                )
                
                if success and response.get('type') == 'video':
                    self.log(f"   ✓ Prediction: {response['prediction']}")
                    self.log(f"   ✓ Confidence: {response['confidence']}%")
                    return True
        finally:
            os.unlink(tmp_file_path)
        
        return False

    def test_humanize_text(self):
        """Test humanize endpoint"""
        test_text = "This AI generated text needs to be humanized for better readability and natural flow."
        
        success, response = self.run_test(
            "Text Humanization",
            "POST",
            "/humanize",
            200,
            data={"text": test_text}
        )
        
        if success:
            required_fields = ['original_text', 'humanized_text']
            for field in required_fields:
                if field not in response:
                    self.log(f"   ❌ Missing field: {field}")
                    return False
            
            if response['original_text'] != test_text:
                self.log(f"   ❌ Original text mismatch")
                return False
                
            self.log(f"   ✓ Original: {response['original_text'][:50]}...")
            self.log(f"   ✓ Humanized: {response['humanized_text'][:50]}...")
            return True
        return False

    def test_history(self):
        """Test history endpoint"""
        success, response = self.run_test(
            "Analysis History",
            "GET",
            "/history",
            200
        )
        
        if success:
            if not isinstance(response, list):
                self.log(f"   ❌ Expected array, got {type(response)}")
                return False
            
            self.log(f"   ✓ Found {len(response)} history items")
            
            # Check structure of first item if exists
            if response:
                item = response[0]
                required_fields = ['id', 'prediction', 'confidence', 'type', 'timestamp']
                for field in required_fields:
                    if field not in item:
                        self.log(f"   ❌ Missing field in history item: {field}")
                        return False
                        
                self.log(f"   ✓ Recent item: {item['type']} - {item['prediction']}")
            
            return True
        return False

    def test_authentication_required(self):
        """Test endpoints require authentication"""
        # Temporarily clear token
        original_token = self.token
        self.token = None
        
        success, _ = self.run_test(
            "Protected Endpoint (No Auth)",
            "GET",
            "/history",
            401
        )
        
        # Restore token
        self.token = original_token
        return success

def main():
    tester = PlegiAiAPITester()
    
    # Test data
    test_user_email = f"test_user_{datetime.now().strftime('%H%M%S')}@example.com"
    test_password = "TestPassword123!"
    test_full_name = "Test User"
    
    print("=" * 60)
    print("🚀 PlegiAi API Testing Suite")
    print("=" * 60)
    
    # Test API root
    if not tester.test_root_endpoint()[0]:
        print("❌ API root endpoint failed - stopping tests")
        return 1
    
    # Test registration
    if not tester.test_register(test_user_email, test_password, test_full_name):
        print("❌ Registration failed - stopping tests")
        return 1
    
    # Test protected endpoints without auth (should fail)
    tester.test_authentication_required()
    
    # Test text analysis
    if not tester.test_text_analysis():
        print("❌ Text analysis failed")
    
    # Test image analysis
    if not tester.test_image_analysis():
        print("❌ Image analysis failed")
    
    # Test video analysis  
    if not tester.test_video_analysis():
        print("❌ Video analysis failed")
    
    # Test humanize
    if not tester.test_humanize_text():
        print("❌ Text humanization failed")
    
    # Test history
    if not tester.test_history():
        print("❌ History retrieval failed")
    
    # Test login with existing user
    tester.token = None  # Clear token
    if not tester.test_login(test_user_email, test_password):
        print("❌ Login failed")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    print(f"🎯 Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    print("=" * 60)
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())