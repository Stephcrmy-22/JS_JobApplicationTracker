// Global state
let currentApplicationId = null;
let isEditing = false;

// ============ INITIALIZATION ============

document.addEventListener('DOMContentLoaded', () => {
  console.log('📱 DOM Content Loaded');
  // Check if we're on the auth page or dashboard
  const token = getToken();
  console.log('🔑 Token found:', !!token);
  
  const currentPage = window.location.pathname;
  console.log('📍 Current page:', currentPage);

  if (currentPage === '/' || currentPage.includes('index.html')) {
    console.log('🔐 Initializing Auth Page');
    initAuthPage();
  } else if (currentPage.includes('dashboard.html') && token) {
    console.log('📊 Initializing Dashboard');
    initDashboard();
  } else if (token) {
    // If we have a token but we're not on dashboard, redirect
    console.log('⏩ Redirecting to dashboard');
    window.location.href = '/dashboard.html';
  }
});

// ============ AUTH PAGE ============

function initAuthPage() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  // Set today's date as default for submission date
  const submissionDate = document.getElementById('submissionDate');
  if (submissionDate) {
    submissionDate.valueAsDate = new Date();
  }
}

function toggleAuth() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const errorMessage = document.getElementById('error-message');

  loginForm.style.display = loginForm.style.display === 'none' ? 'block' : 'none';
  registerForm.style.display = registerForm.style.display === 'none' ? 'block' : 'none';
  errorMessage.style.display = 'none';
}

async function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const errorMessage = document.getElementById('error-message');

  try {
    await login(username, password);
    window.location.href = '/dashboard.html';
  } catch (error) {
    errorMessage.textContent = error.message;
    errorMessage.style.display = 'block';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const username = document.getElementById('registerUsername').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const errorMessage = document.getElementById('error-message');

  if (password !== confirmPassword) {
    errorMessage.textContent = 'Passwords do not match';
    errorMessage.style.display = 'block';
    return;
  }

  try {
    await register(username, password);
    window.location.href = '/dashboard.html';
  } catch (error) {
    errorMessage.textContent = error.message;
    errorMessage.style.display = 'block';
  }
}

// ============ DASHBOARD PAGE ============

async function initDashboard() {
  console.log('🚀 Dashboard initialization started');
  
  const applicationForm = document.getElementById('applicationForm');
  const editApplicationForm = document.getElementById('editApplicationForm');

  if (applicationForm) {
    console.log('✅ Application form found, attaching listener');
    applicationForm.addEventListener('submit', handleAddApplication);
  } else {
    console.error('❌ Application form not found');
  }

  if (editApplicationForm) {
    console.log('✅ Edit form found, attaching listener');
    editApplicationForm.addEventListener('submit', handleUpdateApplication);
  } else {
    console.error('❌ Edit form not found');
  }

  // Load applications and analytics on page load
  try {
    console.log('📋 Loading applications...');
    await loadApplications();
    console.log('✅ Applications loaded');
    
    console.log('📊 Loading analytics...');
    await loadAnalytics();
    console.log('✅ Analytics loaded and ready');
    
  } catch (error) {
    console.error('❌ Error during dashboard initialization:', error);
  }
  
  console.log('✅ Dashboard initialization complete');
}

// ============ TAB SWITCHING ============

function switchTab(tabName) {
  console.log('🔄 Switching to tab:', tabName);
  
  // Hide all tabs
  const tabs = document.querySelectorAll('.tab-content');
  console.log('📋 Found ' + tabs.length + ' tabs');
  tabs.forEach(tab => {
    tab.classList.remove('active');
    console.log('Hidden tab:', tab.id, 'display:', window.getComputedStyle(tab).display);
  });

  // Remove active class from all nav buttons
  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach(btn => btn.classList.remove('active'));

  // Show selected tab
  const selectedTab = document.getElementById(`${tabName}-tab`);
  console.log('📍 Selected tab element found:', !!selectedTab);
  if (selectedTab) {
    selectedTab.classList.add('active');
    console.log('✅ Active tab:', selectedTab.id);
    console.log('✅ Active tab display:', window.getComputedStyle(selectedTab).display);
    console.log('✅ Active tab classes:', selectedTab.className);
  }

  // Set active nav button
  const activeBtn = event.target.closest('.nav-btn');
  console.log('✅ Active button found:', !!activeBtn);
  if (activeBtn) {
    activeBtn.classList.add('active');
  }

  // Update page title
  const pageTitle = document.getElementById('page-title');
  if (pageTitle) {
    pageTitle.textContent = tabName === 'applications' ? 'My Applications' : 'Analytics';
  }

  // Reload data if switching to analytics
  if (tabName === 'analytics') {
    console.log('📊 Analytics tab activated, loading data...');
    loadAnalytics();
  }
}

// ============ APPLICATION MANAGEMENT ============

async function showAddApplicationForm(event) {
  if (event) event.preventDefault();

  const formContainer = document.getElementById('form-container');
  const applicationForm = document.getElementById('applicationForm');

  // Reset form
  applicationForm.reset();
  currentApplicationId = null;
  isEditing = false;

  // Generate next submission ID
  const nextId = await generateNextSubmissionId();
  const submissionIdField = document.getElementById('submissionId');
  submissionIdField.value = nextId;
  submissionIdField.disabled = true;

  // Set today's date
  const submissionDate = document.getElementById('submissionDate');
  submissionDate.valueAsDate = new Date();

  // Update form title
  document.getElementById('form-title').textContent = 'Add New Application';
  document.getElementById('submit-btn').textContent = 'Save Application';

  formContainer.style.display = 'block';
  formContainer.scrollIntoView({ behavior: 'smooth' });
}

function cancelForm() {
  document.getElementById('form-container').style.display = 'none';
  document.getElementById('applicationForm').reset();
  const submissionIdField = document.getElementById('submissionId');
  submissionIdField.disabled = true;
  currentApplicationId = null;
  isEditing = false;
}

async function handleAddApplication(e) {
  e.preventDefault();

  const appData = {
    submission_id: document.getElementById('submissionId').value,
    job_title: document.getElementById('jobTitle').value,
    submission_date: document.getElementById('submissionDate').value,
    status: document.getElementById('status').value,
    company_name: document.getElementById('companyName').value,
    job_url: document.getElementById('jobUrl').value,
    notes: document.getElementById('notes').value
  };

  try {
    if (isEditing) {
      await updateApplication(currentApplicationId, appData);
    } else {
      await createApplication(appData);
    }

    cancelForm();
    loadApplications();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function loadApplications() {
  try {
    console.log('📋 Loading applications...');
    const applications = await getApplications();
    console.log('📊 Retrieved applications:', applications);
    
    const listContainer = document.getElementById('applications-list');
    console.log('✅ Applications list container found:', !!listContainer);

    if (!applications || applications.length === 0) {
      console.log('⚠️ No applications found, showing empty state');
      listContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">📋</div>
          <h3>No applications yet</h3>
          <p>Start by adding your first job application</p>
        </div>
      `;
      return;
    }

    console.log('🎨 Rendering ' + applications.length + ' applications...');
    listContainer.innerHTML = applications.map(app => {
      const isRejected = app.status === 'rejected';
      const cardClass = isRejected ? 'application-card rejected' : 'application-card';
      const editDisabled = isRejected ? 'disabled' : '';
      const deleteDisabled = isRejected ? 'disabled' : '';
      
      return `
      <div class="${cardClass}">
        <div class="app-header">
          <div>
            <h3>${escapeHtml(app.job_title)}</h3>
            <div class="app-company">${escapeHtml(app.company_name || 'N/A')}</div>
          </div>
          <span class="status-badge status-${app.status.replace(' ', '-')}">${formatStatus(app.status)}</span>
        </div>

        <div class="app-details">
          <div class="app-detail-row">
            <span class="app-detail-label">ID:</span>
            <span>${escapeHtml(app.submission_id)}</span>
          </div>
          <div class="app-detail-row">
            <span class="app-detail-label">Submitted:</span>
            <span>${formatDate(app.submission_date)}</span>
          </div>
        </div>

        ${app.notes ? `<div class="app-notes">${escapeHtml(app.notes)}</div>` : ''}

        <div class="app-actions">
          <button class="btn btn-edit" onclick="editApplication(${app.id})" ${editDisabled}>Edit</button>
          <button class="btn btn-delete" onclick="deleteApplicationConfirm(${app.id})" ${deleteDisabled}>Delete</button>
        </div>
      </div>
    `}).join('');
    console.log('✅ Applications rendered successfully');
  } catch (error) {
    console.error('❌ Error loading applications:', error);
  }
}

function editApplication(id) {
  currentApplicationId = id;
  isEditing = true;

  getApplication(id).then(app => {
    document.getElementById('editSubmissionId').value = app.submission_id;
    document.getElementById('editJobTitle').value = app.job_title;
    document.getElementById('editCompanyName').value = app.company_name || '';
    document.getElementById('editSubmissionDate').value = app.submission_date;
    document.getElementById('editStatus').value = app.status;
    document.getElementById('editJobUrl').value = app.job_url || '';
    document.getElementById('editNotes').value = app.notes || '';

    // Disable edit button if status is rejected
    const submitBtn = document.querySelector('#editApplicationForm button[type="submit"]');
    const isRejected = app.status === 'rejected';
    submitBtn.disabled = isRejected;
    submitBtn.style.opacity = isRejected ? '0.5' : '1';
    submitBtn.style.cursor = isRejected ? 'not-allowed' : 'pointer';

    document.getElementById('editModal').style.display = 'block';
  }).catch(error => {
    alert('Error loading application: ' + error.message);
  });
}

function closeEditModal() {
  document.getElementById('editModal').style.display = 'none';
  currentApplicationId = null;
  isEditing = false;
}

async function handleUpdateApplication(e) {
  e.preventDefault();

  const newStatus = document.getElementById('editStatus').value;

  // If marking as hired, ask for confirmation to delete all applications
  if (newStatus === 'hired') {
    const confirmDelete = confirm(
      'You are marking this application as HIRED!\n\n' +
      'Would you like to delete all other applications?\n\n' +
      'Click OK to DELETE all other applications, or Cancel to keep them.'
    );

    if (confirmDelete) {
      // Delete all other applications
      try {
        const applications = await getApplications();
        for (const app of applications) {
          if (app.id !== currentApplicationId) {
            await deleteApplication(app.id);
          }
        }
      } catch (error) {
        alert('Error deleting other applications: ' + error.message);
      }
    }
  }

  const appData = {
    submission_id: document.getElementById('editSubmissionId').value,
    job_title: document.getElementById('editJobTitle').value,
    submission_date: document.getElementById('editSubmissionDate').value,
    status: newStatus,
    company_name: document.getElementById('editCompanyName').value,
    job_url: document.getElementById('editJobUrl').value,
    notes: document.getElementById('editNotes').value
  };

  try {
    await updateApplication(currentApplicationId, appData);
    closeEditModal();
    loadApplications();
    loadAnalytics();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function deleteApplicationConfirm(id) {
  if (confirm('Are you sure you want to delete this application?')) {
    try {
      await deleteApplication(id);
      loadApplications();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  }
}

// ============ ANALYTICS ============

async function loadAnalytics() {
  try {
    console.log('🔍 Loading analytics...');
    
    // Check container visibility first
    const analyticsSection = document.querySelector('.analytics-section');
    const analyticsGrid = document.querySelector('.analytics-grid');
    const analyticsTabs = document.querySelector('.main-content');
    
    console.log('🔍 Container checks:');
    console.log('  - .analytics-section exists:', !!analyticsSection);
    if (analyticsSection) {
      console.log('    - display:', window.getComputedStyle(analyticsSection).display);
      console.log('    - visibility:', window.getComputedStyle(analyticsSection).visibility);
    }
    console.log('  - .analytics-grid exists:', !!analyticsGrid);
    if (analyticsGrid) {
      console.log('    - display:', window.getComputedStyle(analyticsGrid).display);
    }
    console.log('  - .main-content exists:', !!analyticsTabs);
    if (analyticsTabs) {
      console.log('    - display:', window.getComputedStyle(analyticsTabs).display);
    }
    
    const analytics = await getAnalytics();
    console.log('📊 Analytics data:', analytics);
    
    const applications = await getApplications();
    console.log('📋 Applications data:', applications);

    // ===== UPDATE METRICS CARDS =====
    console.log('📈 Updating metrics cards...');
    
    const rejectionsEl = document.getElementById('rejections-count');
    const employerPendingEl = document.getElementById('employer-pending-count');
    const hiredEl = document.getElementById('hired-count');
    
    console.log('Element check - rejections:', !!rejectionsEl, 'employer-pending:', !!employerPendingEl, 'hired:', !!hiredEl);

    const rejectionsValue = analytics.rejections || 0;
    const employerPendingValue = analytics.employer_pending || 0;
    const hiredValue = analytics.hired || 0;

    console.log('Metrics values:', {rejections: rejectionsValue, employer_pending: employerPendingValue, hired: hiredValue});

    if (rejectionsEl) {
      rejectionsEl.textContent = rejectionsValue;
      console.log('✅ Rejections set to:', rejectionsValue);
      console.log('📍 Element HTML:', rejectionsEl.outerHTML);
      console.log('👁️ Element computed style:', window.getComputedStyle(rejectionsEl).display);
      console.log('👁️ Parent card display:', window.getComputedStyle(rejectionsEl.parentElement).display);
    } else {
      console.error('❌ rejections-count element not found');
    }
    
    if (employerPendingEl) {
      employerPendingEl.textContent = employerPendingValue;
      console.log('✅ Employer pending set to:', employerPendingValue);
      console.log('📍 Element HTML:', employerPendingEl.outerHTML);
    } else {
      console.error('❌ employer-pending-count element not found');
    }
    
    if (hiredEl) {
      hiredEl.textContent = hiredValue;
      console.log('✅ Hired set to:', hiredValue);
      console.log('📍 Element HTML:', hiredEl.outerHTML);
    } else {
      console.error('❌ hired-count element not found');
    }
    
    // Check analytics tab visibility
    const analyticsTab = document.getElementById('analytics-tab');
    if (analyticsTab) {
      console.log('🔍 Analytics tab found');
      console.log('✅ Analytics tab display:', window.getComputedStyle(analyticsTab).display);
      console.log('✅ Analytics tab classes:', analyticsTab.className);
    } else {
      console.error('❌ Analytics tab element not found');
    }

    // ===== UPDATE STATUS BREAKDOWN =====
    console.log('📊 Updating status breakdown...');
    const breakdownContainer = document.getElementById('status-breakdown');
    console.log('✅ Status breakdown container found:', !!breakdownContainer);
    
    const statuses = [
      { key: 'waiting-for-employer', label: 'Waiting for Employer', color: '#3b82f6' },
      { key: 'employer-responded', label: 'Employer Responded', color: '#f59e0b' },
      { key: 'for-interview', label: 'For Interview', color: '#10b981' },
      { key: 'negotiation', label: 'Negotiation', color: '#8b5cf6' },
      { key: 'hired', label: 'Hired', color: '#059669' },
      { key: 'rejected', label: 'Rejected', color: '#ef4444' }
    ];

    const counts = {};
    statuses.forEach(status => {
      counts[status.key] = analytics.byStatus[status.key] || 0;
    });

    const maxCount = Math.max(...Object.values(counts), 1);
    console.log('📈 Status counts:', counts);

    if (breakdownContainer) {
      breakdownContainer.innerHTML = statuses.map(status => {
        const count = counts[status.key] || 0;
        const percentage = count > 0 ? (count / maxCount) * 100 : 0;

        return `
          <div class="breakdown-item">
            <div class="breakdown-label">
              <span style="display: inline-block; width: 12px; height: 12px; border-radius: 3px; background-color: ${status.color};"></span>
              ${status.label}
            </div>
            <div class="breakdown-bar">
              <div class="breakdown-fill" style="width: ${percentage}%; background-color: ${status.color};">
                ${count > 0 ? count : ''}
              </div>
            </div>
            <div class="breakdown-count">${count}</div>
          </div>
        `;
      }).join('');
      console.log('✅ Status breakdown updated');
    } else {
      console.error('❌ Status breakdown container not found');
    }

    // ===== UPDATE APPLICATIONS TABLE =====
    console.log('📋 Updating applications table...');
    const tableContainer = document.getElementById('analytics-table-container');
    console.log('✅ Table container found:', !!tableContainer);
    
    if (!applications || applications.length === 0) {
      console.log('⚠️ No applications to display');
      if (tableContainer) {
        tableContainer.innerHTML = `<div class="empty-state"><p>No applications to display</p></div>`;
      }
      return;
    }

    // Store applications globally for filtering
    window.allApplications = applications;
    console.log('💾 Stored applications for filtering');

    // Render filter and table
    renderFilterControls();
    displayAnalyticsTable(applications);
    
    console.log('✅ Analytics loaded successfully');
    
  } catch (error) {
    console.error('❌ Error loading analytics:', error);
    const tableContainer = document.getElementById('analytics-table-container');
    if (tableContainer) {
      tableContainer.innerHTML = '<p style="color: red; font-weight: bold;">Error: ' + error.message + '</p>';
    }
  }
}

function renderFilterControls() {
  console.log('🎨 renderFilterControls called');
  const tableContainer = document.getElementById('analytics-table-container');
  console.log('✅ Table container exists:', !!tableContainer);
  
  if (!tableContainer) {
    console.error('❌ Table container not found for filter controls');
    return;
  }

  const filterHTML = `
    <div class="analytics-filters">
      <div class="filter-group">
        <input 
          type="text" 
          id="filter-app-id" 
          placeholder="Filter by Application ID" 
          class="filter-input"
          onkeyup="applyFilters()"
        >
      </div>
      <div class="filter-group">
        <input 
          type="text" 
          id="filter-job-title" 
          placeholder="Filter by Job Title" 
          class="filter-input"
          onkeyup="applyFilters()"
        >
      </div>
      <div class="filter-group">
        <select id="filter-status" class="filter-input" onchange="applyFilters()">
          <option value="">All Statuses</option>
          <option value="waiting-for-employer">Waiting for Employer</option>
          <option value="employer-responded">Employer Responded</option>
          <option value="for-interview">For Interview</option>
          <option value="negotiation">Negotiation</option>
          <option value="hired">Hired</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      <div class="filter-group">
        <label>From Date:</label>
        <input 
          type="date" 
          id="filter-date-from" 
          class="filter-input"
          onchange="applyFilters()"
        >
      </div>
      <div class="filter-group">
        <label>To Date:</label>
        <input 
          type="date" 
          id="filter-date-to" 
          class="filter-input"
          onchange="applyFilters()"
        >
      </div>
      <button class="filter-btn" onclick="clearFilters()">Clear Filters</button>
    </div>
    <div id="filtered-table"></div>
  `;

  tableContainer.innerHTML = filterHTML;
  console.log('✅ Filter controls rendered successfully');
}

function applyFilters() {
  console.log('🔍 applyFilters called');
  
  if (!window.allApplications) {
    console.error('❌ Applications data not available');
    return;
  }

  const appIdFilter = (document.getElementById('filter-app-id')?.value || '').toLowerCase();
  const jobTitleFilter = (document.getElementById('filter-job-title')?.value || '').toLowerCase();
  const statusFilter = document.getElementById('filter-status')?.value || '';
  const dateFromFilter = document.getElementById('filter-date-from')?.value || '';
  const dateToFilter = document.getElementById('filter-date-to')?.value || '';

  console.log('📋 Applying filters:', {appId: appIdFilter, jobTitle: jobTitleFilter, status: statusFilter, dateFrom: dateFromFilter, dateTo: dateToFilter});

  const filtered = window.allApplications.filter(app => {
    // Filter by Application ID
    if (appIdFilter && !app.submission_id.toLowerCase().includes(appIdFilter)) {
      return false;
    }

    // Filter by Job Title
    if (jobTitleFilter && !app.job_title.toLowerCase().includes(jobTitleFilter)) {
      return false;
    }

    // Filter by Status
    if (statusFilter && app.status !== statusFilter) {
      return false;
    }

    // Filter by Date Range
    if (dateFromFilter && app.submission_date < dateFromFilter) {
      return false;
    }
    if (dateToFilter && app.submission_date > dateToFilter) {
      return false;
    }

    return true;
  });

  console.log('✅ Filtered: ' + filtered.length + ' results out of ' + window.allApplications.length);
  displayAnalyticsTable(filtered);
}

function clearFilters() {
  console.log('🗑️ Clearing filters...');
  document.getElementById('filter-app-id').value = '';
  document.getElementById('filter-job-title').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-date-from').value = '';
  document.getElementById('filter-date-to').value = '';
  displayAnalyticsTable(window.allApplications);
}

function displayAnalyticsTable(applications) {
  console.log('🎨 displayAnalyticsTable called with ' + (applications ? applications.length : 0) + ' apps');
  
  const filteredTableContainer = document.getElementById('filtered-table');
  console.log('✅ Filtered table container exists:', !!filteredTableContainer);
  
  if (!filteredTableContainer) {
    console.error('❌ Filtered table container not found');
    return;
  }

  if (!applications || applications.length === 0) {
    console.log('⚠️ No applications to display');
    filteredTableContainer.innerHTML = `<div class="empty-state"><p>No applications match your filters</p></div>`;
    return;
  }

  const tableHTML = `
    <table class="analytics-table">
      <thead>
        <tr>
          <th>Application ID</th>
          <th>Job Title</th>
          <th>Company Name</th>
          <th>Application Date</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${applications.map(app => `
          <tr class="status-${app.status}">
            <td>${escapeHtml(app.submission_id)}</td>
            <td>${escapeHtml(app.job_title)}</td>
            <td>${escapeHtml(app.company_name || 'N/A')}</td>
            <td>${formatDate(app.submission_date)}</td>
            <td><span class="status-badge status-${app.status.replace(' ', '-')}">${formatStatus(app.status)}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  filteredTableContainer.innerHTML = tableHTML;
  console.log('✅ Table displayed with ' + applications.length + ' rows');
}

// ============ AUTHENTICATION ============

function logout() {
  clearAuthData();
  window.location.href = '/';
}

// ============ UTILITY FUNCTIONS ============

function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

function formatStatus(status) {
  const statusMap = {
    'waiting-for-employer': 'Waiting',
    'employer-responded': 'Processing',
    'for-interview': 'Interview',
    'negotiation': 'Negotiation',
    'hired': 'Hired',
    'rejected': 'Rejected'
  };
  return statusMap[status] || status;
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============ ID GENERATION ============

async function generateNextSubmissionId() {
  try {
    const applications = await getApplications();
    const nextNumber = (applications.length + 1).toString().padStart(3, '0');
    return `APP-${nextNumber}`;
  } catch (error) {
    // Fallback to a timestamp-based ID if API fails
    return `APP-${Date.now()}`;
  }
}

// Close modal when clicking outside of it
window.onclick = function (event) {
  const modal = document.getElementById('editModal');
  if (event.target === modal) {
    closeEditModal();
  }
};
