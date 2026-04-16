import requests
import sys
import json
from datetime import datetime

class PlegiAITester:
    def __init__(self, base_url="https://plegi-verify.preview.emergentagent.com"):
        self.base_url = base_url
        self.user_token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_user_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'
        
        if files:
            # Remove Content-Type for file uploads
            headers.pop('Content-Type', None)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, headers=headers, files=files, data=data)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        success, response = self.run_test(
            "API Root",
            "GET",
            "",
            200
        )
        return success

    def test_user_registration(self):
        """Test user registration"""
        test_user = {
            "email": f"testuser_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "full_name": "Test User"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            201,
            data=test_user
        )
        
        if success and 'access_token' in response:
            self.user_token = response['access_token']
            self.test_user_id = response.get('user', {}).get('id')
            print(f"   User registered: {test_user['email']}")
        
        return success

    def test_admin_login(self):
        """Test admin login"""
        admin_creds = {
            "email": "admin@plegiai.com",
            "password": "Admin@123"
        }
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=admin_creds
        )
        
        if success and 'access_token' in response:
            self.admin_token = response['access_token']
            print(f"   Admin logged in successfully")
        
        return success

    def test_grammar_check(self):
        """Test grammar checker"""
        if not self.user_token:
            print("❌ Skipping grammar test - no user token")
            return False
            
        test_text = {
            "text": "This are a test sentence with grammar error.",
            "language": "en-US"
        }
        
        success, response = self.run_test(
            "Grammar Check",
            "POST",
            "grammar/check",
            200,
            data=test_text,
            token=self.user_token
        )
        
        if success:
            print(f"   Found {response.get('total_errors', 0)} grammar errors")
        
        return success

    def test_paraphrase(self):
        """Test paraphraser"""
        if not self.user_token:
            print("❌ Skipping paraphrase test - no user token")
            return False
            
        test_data = {
            "text": "The quick brown fox jumps over the lazy dog.",
            "mode": "standard",
            "strength": 5
        }
        
        success, response = self.run_test(
            "Paraphrase Text",
            "POST",
            "paraphrase/",
            200,
            data=test_data,
            token=self.user_token
        )
        
        if success:
            print(f"   Original: {test_data['text'][:50]}...")
            print(f"   Paraphrased: {response.get('paraphrased_text', '')[:50]}...")
        
        return success

    def test_plagiarism_check(self):
        """Test plagiarism checker"""
        if not self.user_token:
            print("❌ Skipping plagiarism test - no user token")
            return False
            
        test_text = {
            "text": "Artificial intelligence has revolutionized numerous industries by automating complex tasks."
        }
        
        success, response = self.run_test(
            "Plagiarism Check",
            "POST",
            "plagiarism/check",
            200,
            data=test_text,
            token=self.user_token
        )
        
        if success:
            print(f"   Plagiarism: {response.get('plagiarism_percentage', 0)}%")
            print(f"   Verdict: {response.get('verdict', 'Unknown')}")
        
        return success

    def test_ai_detector(self):
        """Test AI detector"""
        if not self.user_token:
            print("❌ Skipping AI detector test - no user token")
            return False
            
        test_text = {
            "text": "This is a sample text to test AI detection capabilities using advanced algorithms."
        }
        
        success, response = self.run_test(
            "AI Detection",
            "POST",
            "ai-detector/",
            200,
            data=test_text,
            token=self.user_token
        )
        
        if success:
            print(f"   AI Probability: {response.get('ai_probability', 0)}%")
            print(f"   Verdict: {response.get('verdict', 'Unknown')}")
        
        return success

    def test_humanizer(self):
        """Test humanizer"""
        if not self.user_token:
            print("❌ Skipping humanizer test - no user token")
            return False
            
        test_text = {
            "text": "The implementation of artificial intelligence systems requires careful consideration of various factors."
        }
        
        success, response = self.run_test(
            "Humanize Text",
            "POST",
            "humanizer/",
            200,
            data=test_text,
            token=self.user_token
        )
        
        if success:
            print(f"   Original: {test_text['text'][:50]}...")
            print(f"   Humanized: {response.get('humanized_text', '')[:50]}...")
        
        return success

    def test_file_upload(self):
        """Test file upload"""
        if not self.user_token:
            print("❌ Skipping file upload test - no user token")
            return False
            
        # Create a simple text file for testing
        test_content = "This is a test document for file upload functionality."
        
        files = {
            'file': ('test.txt', test_content, 'text/plain')
        }
        
        success, response = self.run_test(
            "File Upload",
            "POST",
            "upload/file",
            200,
            files=files,
            token=self.user_token
        )
        
        if success:
            print(f"   Extracted text length: {response.get('text_length', 0)} chars")
            print(f"   File size: {response.get('file_size_mb', 0)} MB")
        
        return success

    def test_admin_analytics(self):
        """Test admin analytics"""
        if not self.admin_token:
            print("❌ Skipping admin analytics test - no admin token")
            return False
            
        success, response = self.run_test(
            "Admin Analytics",
            "GET",
            "admin/analytics",
            200,
            token=self.admin_token
        )
        
        if success:
            users = response.get('users', {})
            checks = response.get('checks', {})
            print(f"   Total users: {users.get('total', 0)}")
            print(f"   Total checks: {checks.get('total', 0)}")
        
        return success

    def test_admin_users(self):
        """Test admin user management"""
        if not self.admin_token:
            print("❌ Skipping admin users test - no admin token")
            return False
            
        success, response = self.run_test(
            "Admin Get Users",
            "GET",
            "admin/users",
            200,
            token=self.admin_token
        )
        
        if success:
            users = response.get('users', [])
            print(f"   Found {len(users)} users")
        
        return success

    def test_admin_settings(self):
        """Test admin settings"""
        if not self.admin_token:
            print("❌ Skipping admin settings test - no admin token")
            return False
            
        # Get settings
        success, response = self.run_test(
            "Admin Get Settings",
            "GET",
            "admin/settings",
            200,
            token=self.admin_token
        )
        
        if not success:
            return False
        
        # Update settings
        update_data = {
            "ai_detection_threshold": 75.0,
            "max_file_size_mb": 15
        }
        
        success, response = self.run_test(
            "Admin Update Settings",
            "PATCH",
            "admin/settings",
            200,
            data=update_data,
            token=self.admin_token
        )
        
        return success

    def test_unauthorized_access(self):
        """Test unauthorized access to protected endpoints"""
        success, response = self.run_test(
            "Unauthorized Grammar Check",
            "POST",
            "grammar/check",
            401,
            data={"text": "test"}
        )
        return success

    def test_admin_only_access(self):
        """Test admin-only access with user token"""
        if not self.user_token:
            print("❌ Skipping admin access test - no user token")
            return False
            
        success, response = self.run_test(
            "User Access to Admin Endpoint",
            "GET",
            "admin/analytics",
            403,
            token=self.user_token
        )
        return success

def main():
    print("🚀 Starting PlegiAI Backend API Tests")
    print("=" * 50)
    
    tester = PlegiAITester()
    
    # Test sequence
    tests = [
        ("API Root", tester.test_root_endpoint),
        ("User Registration", tester.test_user_registration),
        ("Admin Login", tester.test_admin_login),
        ("Grammar Check", tester.test_grammar_check),
        ("Paraphrase", tester.test_paraphrase),
        ("Plagiarism Check", tester.test_plagiarism_check),
        ("AI Detector", tester.test_ai_detector),
        ("Humanizer", tester.test_humanizer),
        ("File Upload", tester.test_file_upload),
        ("Admin Analytics", tester.test_admin_analytics),
        ("Admin Users", tester.test_admin_users),
        ("Admin Settings", tester.test_admin_settings),
        ("Unauthorized Access", tester.test_unauthorized_access),
        ("Admin-Only Access", tester.test_admin_only_access),
    ]
    
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())