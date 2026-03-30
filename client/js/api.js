// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Get token from localStorage
function getToken() {
  return localStorage.getItem('token');
}

// Set token in localStorage
function setToken(token) {
  localStorage.setItem('token', token);
}

// Set user ID
function setUserId(userId) {
  localStorage.setItem('userId', userId);
}

// Clear auth data
function clearAuthData() {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
}

// ============ AUTHENTICATION API ============

async function register(username, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    setToken(data.token);
    setUserId(data.userId);
    return data;
  } catch (error) {
    throw error;
  }
}

async function login(username, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    setToken(data.token);
    setUserId(data.userId);
    return data;
  } catch (error) {
    throw error;
  }
}

// ============ JOB APPLICATIONS API ============

async function getApplications() {
  try {
    console.log('📡 Fetching applications from API...');
    const response = await fetch(`${API_BASE_URL}/applications`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('📨 API Response status:', response.status);

    if (!response.ok) {
      throw new Error('Failed to fetch applications');
    }

    const data = await response.json();
    console.log('✅ Applications fetched:', data.length, 'items');
    return data;
  } catch (error) {
    console.error('❌ Error fetching applications:', error);
    throw error;
  }
}

async function getApplication(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/applications/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch application');
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
}

async function createApplication(appData) {
  try {
    const response = await fetch(`${API_BASE_URL}/applications`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(appData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create application');
    }

    return data;
  } catch (error) {
    throw error;
  }
}

async function updateApplication(id, appData) {
  try {
    const response = await fetch(`${API_BASE_URL}/applications/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(appData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to update application');
    }

    return data;
  } catch (error) {
    throw error;
  }
}

async function deleteApplication(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/applications/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete application');
    }

    return data;
  } catch (error) {
    throw error;
  }
}

// ============ ANALYTICS API ============

async function getAnalytics() {
  try {
    console.log('📡 Fetching analytics from API...');
    const response = await fetch(`${API_BASE_URL}/analytics`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('📨 Analytics API Response status:', response.status);

    if (!response.ok) {
      throw new Error('Failed to fetch analytics');
    }

    const data = await response.json();
    console.log('✅ Analytics fetched:', data);
    return data;
  } catch (error) {
    console.error('❌ Error fetching analytics:', error);
    throw error;
  }
}
