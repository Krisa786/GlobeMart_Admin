/**
 * Simple test script to verify authentication flow
 * Run this in the browser console after logging in to test the flow
 */

// Test function to verify authentication flow
async function testAuthFlow() {
  console.log('🧪 Testing authentication flow...');
  
  try {
    // Test 1: Check if we can make authenticated requests
    console.log('📡 Test 1: Making authenticated request to /auth/me...');
    const response = await fetch('http://localhost:3001/auth/me', {
      method: 'GET',
      credentials: 'include', // Important for httpOnly cookies
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Test 1 passed: Authenticated request successful');
      console.log('User data:', data);
    } else {
      console.log('❌ Test 1 failed: Authenticated request failed');
      const errorData = await response.json().catch(() => ({}));
      console.log('Error:', errorData);
    }
    
    // Test 2: Test token refresh
    console.log('🔄 Test 2: Testing token refresh...');
    const refreshResponse = await fetch('http://localhost:3001/auth/refresh', {
      method: 'POST',
      credentials: 'include', // Important for httpOnly cookies
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Refresh response status:', refreshResponse.status);
    
    if (refreshResponse.ok) {
      const refreshData = await refreshResponse.json();
      console.log('✅ Test 2 passed: Token refresh successful');
      console.log('Refresh data:', refreshData);
    } else {
      console.log('❌ Test 2 failed: Token refresh failed');
      const errorData = await refreshResponse.json().catch(() => ({}));
      console.log('Error:', errorData);
    }
    
    // Test 3: Check localStorage
    console.log('💾 Test 3: Checking localStorage...');
    const accessToken = localStorage.getItem('access_token');
    console.log('Access token in localStorage:', accessToken ? 'Present' : 'Not present');
    
    // Test 4: Check cookies (if accessible)
    console.log('🍪 Test 4: Checking cookies...');
    console.log('Document cookies:', document.cookie);
    
  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

// Test function to simulate page refresh scenario
async function testPageRefresh() {
  console.log('🔄 Testing page refresh scenario...');
  
  try {
    // Clear localStorage to simulate page refresh
    localStorage.removeItem('access_token');
    console.log('Cleared localStorage access token');
    
    // Try to make authenticated request (should work with httpOnly cookies)
    console.log('📡 Making authenticated request after "refresh"...');
    const response = await fetch('http://localhost:3001/auth/me', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Page refresh test passed: Authenticated request successful after localStorage clear');
      console.log('User data:', data);
    } else {
      console.log('❌ Page refresh test failed: Authenticated request failed after localStorage clear');
      const errorData = await response.json().catch(() => ({}));
      console.log('Error:', errorData);
    }
    
  } catch (error) {
    console.error('❌ Page refresh test failed with error:', error);
  }
}

// Export functions for use in console
window.testAuthFlow = testAuthFlow;
window.testPageRefresh = testPageRefresh;

console.log('🧪 Authentication test functions loaded!');
console.log('Run testAuthFlow() to test the authentication flow');
console.log('Run testPageRefresh() to test the page refresh scenario');
