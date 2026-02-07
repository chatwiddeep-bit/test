#!/usr/bin/env python3
"""
Backend API Testing for Matrimony App
Tests all CRUD operations and search functionality
"""

import requests
import json
import sys
from datetime import datetime
import base64

# Backend URL from frontend environment
BACKEND_URL = "https://heartunion-2.preview.emergentagent.com/api"

# Test data for matrimony profiles
test_profile_data = {
    "personal_info": {
        "name": "Priya Sharma",
        "dob": "1995-03-15",
        "gender": "Female",
        "religion": "Hindu",
        "caste": "Brahmin",
        "education": "MBA",
        "occupation": "Software Engineer",
        "income": "8-10 LPA",
        "height": "5'4\"",
        "marital_status": "Never Married"
    },
    "hobbies": ["Reading", "Cooking", "Dancing", "Traveling"],
    "address": {
        "street": "123 MG Road",
        "city": "Bangalore",
        "state": "Karnataka",
        "country": "India",
        "pincode": "560001"
    },
    "relatives": [
        {
            "name": "Rajesh Sharma",
            "relation": "Father",
            "occupation": "Business Owner",
            "phone": "+91-9876543210"
        },
        {
            "name": "Sunita Sharma",
            "relation": "Mother",
            "occupation": "Homemaker",
            "phone": "+91-9876543211"
        }
    ],
    "contact": {
        "phone": "+91-9876543212",
        "email": "priya.sharma@email.com"
    },
    "photos": ["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="],
    "about_me": "I am a software engineer working in Bangalore. I love to read books, cook traditional Indian food, and explore new places. Looking for a life partner who shares similar values and interests.",
    "partner_preference": "Looking for an educated, family-oriented person with good values. Preferably working in IT or similar field. Should be understanding and supportive."
}

test_profile_data_2 = {
    "personal_info": {
        "name": "Rahul Gupta",
        "dob": "1992-07-20",
        "gender": "Male",
        "religion": "Hindu",
        "caste": "Vaishya",
        "education": "B.Tech",
        "occupation": "Data Scientist",
        "income": "12-15 LPA",
        "height": "5'10\"",
        "marital_status": "Never Married"
    },
    "hobbies": ["Cricket", "Photography", "Music", "Fitness"],
    "address": {
        "street": "456 Park Street",
        "city": "Mumbai",
        "state": "Maharashtra",
        "country": "India",
        "pincode": "400001"
    },
    "relatives": [
        {
            "name": "Suresh Gupta",
            "relation": "Father",
            "occupation": "Doctor",
            "phone": "+91-9876543220"
        }
    ],
    "contact": {
        "phone": "+91-9876543221",
        "email": "rahul.gupta@email.com"
    },
    "photos": ["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="],
    "about_me": "Data scientist with passion for cricket and photography. Love to stay fit and explore new technologies.",
    "partner_preference": "Looking for an educated, independent woman who values family and has her own career goals."
}

class MatrimonyAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.created_profile_ids = []
        self.test_results = []
        
    def log_test(self, test_name, success, message, details=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if details:
            print(f"   Details: {details}")
        
        self.test_results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "details": details
        })
    
    def test_health_check(self):
        """Test health check endpoint"""
        try:
            response = requests.get(f"{self.base_url}/health", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if "status" in data and data["status"] == "healthy":
                    self.log_test("Health Check", True, "Health endpoint working correctly")
                    return True
                else:
                    self.log_test("Health Check", False, "Health endpoint returned unexpected response", data)
                    return False
            else:
                self.log_test("Health Check", False, f"Health endpoint returned status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Health Check", False, f"Health endpoint failed with error: {str(e)}")
            return False
    
    def test_create_profile(self, profile_data, profile_name="Profile"):
        """Test profile creation"""
        try:
            response = requests.post(
                f"{self.base_url}/profiles",
                json=profile_data,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["personal_info"]["name"] == profile_data["personal_info"]["name"]:
                    profile_id = data["id"]
                    self.created_profile_ids.append(profile_id)
                    self.log_test(f"Create {profile_name}", True, f"Profile created successfully with ID: {profile_id}")
                    return profile_id
                else:
                    self.log_test(f"Create {profile_name}", False, "Profile creation returned unexpected response", data)
                    return None
            else:
                self.log_test(f"Create {profile_name}", False, f"Profile creation failed with status {response.status_code}", response.text)
                return None
        except Exception as e:
            self.log_test(f"Create {profile_name}", False, f"Profile creation failed with error: {str(e)}")
            return None
    
    def test_get_all_profiles(self):
        """Test getting all profiles"""
        try:
            response = requests.get(f"{self.base_url}/profiles", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get All Profiles", True, f"Retrieved {len(data)} profiles successfully")
                    return True
                else:
                    self.log_test("Get All Profiles", False, "Get all profiles returned non-list response", data)
                    return False
            else:
                self.log_test("Get All Profiles", False, f"Get all profiles failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Get All Profiles", False, f"Get all profiles failed with error: {str(e)}")
            return False
    
    def test_get_profiles_with_filters(self):
        """Test getting profiles with filters"""
        try:
            # Test gender filter
            response = requests.get(f"{self.base_url}/profiles?gender=Female", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get Profiles with Gender Filter", True, f"Retrieved {len(data)} female profiles")
                else:
                    self.log_test("Get Profiles with Gender Filter", False, "Gender filter returned non-list response", data)
                    return False
            else:
                self.log_test("Get Profiles with Gender Filter", False, f"Gender filter failed with status {response.status_code}", response.text)
                return False
            
            # Test city filter
            response = requests.get(f"{self.base_url}/profiles?city=Bangalore", timeout=10)
            if response.status_code == 200:
                data = response.json()
                self.log_test("Get Profiles with City Filter", True, f"Retrieved {len(data)} profiles from Bangalore")
                return True
            else:
                self.log_test("Get Profiles with City Filter", False, f"City filter failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Get Profiles with Filters", False, f"Profile filtering failed with error: {str(e)}")
            return False
    
    def test_get_single_profile(self, profile_id):
        """Test getting single profile by ID"""
        try:
            response = requests.get(f"{self.base_url}/profiles/{profile_id}", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == profile_id:
                    self.log_test("Get Single Profile", True, f"Retrieved profile {profile_id} successfully")
                    return True
                else:
                    self.log_test("Get Single Profile", False, "Get single profile returned unexpected response", data)
                    return False
            elif response.status_code == 404:
                self.log_test("Get Single Profile", False, f"Profile {profile_id} not found (404)")
                return False
            else:
                self.log_test("Get Single Profile", False, f"Get single profile failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Get Single Profile", False, f"Get single profile failed with error: {str(e)}")
            return False
    
    def test_get_nonexistent_profile(self):
        """Test getting non-existent profile"""
        fake_id = "non-existent-id-12345"
        try:
            response = requests.get(f"{self.base_url}/profiles/{fake_id}", timeout=10)
            if response.status_code == 404:
                self.log_test("Get Non-existent Profile", True, "Correctly returned 404 for non-existent profile")
                return True
            else:
                self.log_test("Get Non-existent Profile", False, f"Expected 404 but got {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Get Non-existent Profile", False, f"Get non-existent profile failed with error: {str(e)}")
            return False
    
    def test_update_profile(self, profile_id):
        """Test updating profile"""
        update_data = {
            "personal_info": {
                "name": "Priya Sharma Updated",
                "dob": "1995-03-15",
                "gender": "Female",
                "religion": "Hindu",
                "caste": "Brahmin",
                "education": "MBA",
                "occupation": "Senior Software Engineer",
                "income": "10-12 LPA",
                "height": "5'4\"",
                "marital_status": "Never Married"
            },
            "about_me": "Updated profile: I am a senior software engineer with 5+ years of experience."
        }
        
        try:
            response = requests.put(
                f"{self.base_url}/profiles/{profile_id}",
                json=update_data,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if (data["personal_info"]["name"] == "Priya Sharma Updated" and 
                    data["personal_info"]["occupation"] == "Senior Software Engineer"):
                    self.log_test("Update Profile", True, f"Profile {profile_id} updated successfully")
                    return True
                else:
                    self.log_test("Update Profile", False, "Profile update didn't reflect changes properly", data)
                    return False
            elif response.status_code == 404:
                self.log_test("Update Profile", False, f"Profile {profile_id} not found for update (404)")
                return False
            else:
                self.log_test("Update Profile", False, f"Profile update failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Update Profile", False, f"Profile update failed with error: {str(e)}")
            return False
    
    def test_update_nonexistent_profile(self):
        """Test updating non-existent profile"""
        fake_id = "non-existent-id-12345"
        update_data = {"about_me": "This should fail"}
        
        try:
            response = requests.put(
                f"{self.base_url}/profiles/{fake_id}",
                json=update_data,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 404:
                self.log_test("Update Non-existent Profile", True, "Correctly returned 404 for non-existent profile update")
                return True
            else:
                self.log_test("Update Non-existent Profile", False, f"Expected 404 but got {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Update Non-existent Profile", False, f"Update non-existent profile failed with error: {str(e)}")
            return False
    
    def test_search_profiles(self):
        """Test profile search functionality"""
        try:
            # Search by name
            response = requests.get(f"{self.base_url}/profiles/search/Priya", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Search by Name", True, f"Found {len(data)} profiles matching 'Priya'")
                else:
                    self.log_test("Search by Name", False, "Search returned non-list response", data)
                    return False
            else:
                self.log_test("Search by Name", False, f"Search failed with status {response.status_code}", response.text)
                return False
            
            # Search by city
            response = requests.get(f"{self.base_url}/profiles/search/Bangalore", timeout=10)
            if response.status_code == 200:
                data = response.json()
                self.log_test("Search by City", True, f"Found {len(data)} profiles matching 'Bangalore'")
            else:
                self.log_test("Search by City", False, f"City search failed with status {response.status_code}", response.text)
                return False
            
            # Search by occupation
            response = requests.get(f"{self.base_url}/profiles/search/Engineer", timeout=10)
            if response.status_code == 200:
                data = response.json()
                self.log_test("Search by Occupation", True, f"Found {len(data)} profiles matching 'Engineer'")
                return True
            else:
                self.log_test("Search by Occupation", False, f"Occupation search failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Search Profiles", False, f"Profile search failed with error: {str(e)}")
            return False
    
    def test_delete_profile(self, profile_id):
        """Test deleting profile"""
        try:
            response = requests.delete(f"{self.base_url}/profiles/{profile_id}", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "deleted" in data["message"].lower():
                    self.log_test("Delete Profile", True, f"Profile {profile_id} deleted successfully")
                    return True
                else:
                    self.log_test("Delete Profile", False, "Delete profile returned unexpected response", data)
                    return False
            elif response.status_code == 404:
                self.log_test("Delete Profile", False, f"Profile {profile_id} not found for deletion (404)")
                return False
            else:
                self.log_test("Delete Profile", False, f"Profile deletion failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Delete Profile", False, f"Profile deletion failed with error: {str(e)}")
            return False
    
    def test_delete_nonexistent_profile(self):
        """Test deleting non-existent profile"""
        fake_id = "non-existent-id-12345"
        try:
            response = requests.delete(f"{self.base_url}/profiles/{fake_id}", timeout=10)
            if response.status_code == 404:
                self.log_test("Delete Non-existent Profile", True, "Correctly returned 404 for non-existent profile deletion")
                return True
            else:
                self.log_test("Delete Non-existent Profile", False, f"Expected 404 but got {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_test("Delete Non-existent Profile", False, f"Delete non-existent profile failed with error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all API tests"""
        print(f"🚀 Starting Matrimony App Backend API Tests")
        print(f"Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Test 1: Health Check
        self.test_health_check()
        
        # Test 2: Create profiles
        profile_id_1 = self.test_create_profile(test_profile_data, "Profile 1 (Priya)")
        profile_id_2 = self.test_create_profile(test_profile_data_2, "Profile 2 (Rahul)")
        
        # Test 3: Get all profiles
        self.test_get_all_profiles()
        
        # Test 4: Get profiles with filters
        self.test_get_profiles_with_filters()
        
        # Test 5: Get single profile (if we have a valid ID)
        if profile_id_1:
            self.test_get_single_profile(profile_id_1)
        
        # Test 6: Get non-existent profile
        self.test_get_nonexistent_profile()
        
        # Test 7: Update profile (if we have a valid ID)
        if profile_id_1:
            self.test_update_profile(profile_id_1)
        
        # Test 8: Update non-existent profile
        self.test_update_nonexistent_profile()
        
        # Test 9: Search profiles
        self.test_search_profiles()
        
        # Test 10: Delete profile (if we have a valid ID)
        if profile_id_2:
            self.test_delete_profile(profile_id_2)
        
        # Test 11: Delete non-existent profile
        self.test_delete_nonexistent_profile()
        
        # Clean up remaining profiles
        for profile_id in self.created_profile_ids:
            if profile_id != profile_id_2:  # Already deleted profile_id_2
                try:
                    requests.delete(f"{self.base_url}/profiles/{profile_id}", timeout=5)
                except:
                    pass
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        if total - passed > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  - {result['test']}: {result['message']}")
        
        return passed == total

if __name__ == "__main__":
    tester = MatrimonyAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)