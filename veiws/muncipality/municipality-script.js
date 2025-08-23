// Global variables
let currentSection = 'dashboard';
let ticketTrendChart = null;
let categoryChart = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    initializeCharts();
    animateElements();
});

function initializeApp() {
    // Add entrance animations
    setTimeout(() => {
        document.querySelector('.sidebar').classList.add('slide-in-left');
        document.querySelector('.main-content').classList.add('fade-in');
    }, 100);

    // Animate KPI cards
    const kpiCards = document.querySelectorAll('.kpi-card');
    kpiCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('bounce-in');
        }, 200 + (index * 100));
    });

    // Start real-time updates
    startRealTimeUpdates();
}

function setupEventListeners() {
    // Search functionality
    const searchInput = document.querySelector('.search-container input');
    searchInput.addEventListener('input', handleSearch);

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.notifications') && !e.target.closest('.notifications-panel')) {
            closeNotifications();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            document.querySelector('.search-container input').focus();
        }
        if (e.key === 'Escape') {
            closeNotifications();
        }
    });

    // Filter change handlers
    document.getElementById('statusFilter')?.addEventListener('change', applyFilters);
    document.getElementById('priorityFilter')?.addEventListener('change', applyFilters);
    document.getElementById('categoryFilter')?.addEventListener('change', applyFilters);

    // Bulk actions
    document.getElementById('selectAll')?.addEventListener('change', toggleSelectAll);
}

// Navigation Functions
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionName + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.nav-item').classList.add('active');

    // Update breadcrumb
    document.getElementById('currentSection').textContent = 
        sectionName.charAt(0).toUpperCase() + sectionName.slice(1);

    currentSection = sectionName;

    // Initialize section-specific features
    if (sectionName === 'dashboard') {
        updateDashboardData();
    } else if (sectionName === 'tickets') {
        loadTickets();
    }
}

function toggleNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.classList.toggle('active');
}

function closeNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.classList.remove('active');
}

function toggleProfileMenu() {
    // Profile menu functionality would go here
    showNotification('Profile menu functionality coming soon!');
}

// Chart Initialization
function initializeCharts() {
    initializeTicketTrendChart();
    initializeCategoryChart();
}

function initializeTicketTrendChart() {
    const ctx = document.getElementById('ticketTrendChart');
    if (!ctx) return;

    ticketTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'New Tickets',
                data: [12, 19, 8, 15, 22, 8, 14],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Resolved Tickets',
                data: [8, 15, 12, 18, 20, 12, 16],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function initializeCategoryChart() {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Infrastructure', 'Utilities', 'Safety', 'Environment', 'Other'],
            datasets: [{
                data: [35, 25, 20, 15, 5],
                backgroundColor: [
                    '#3b82f6',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#6b7280'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                }
            }
        }
    });
}

// Dashboard Functions
function updateDashboardData() {
    // Simulate real-time data updates
    const kpiValues = document.querySelectorAll('.kpi-value');
    kpiValues.forEach(value => {
        const currentValue = parseInt(value.textContent);
        const change = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
        if (change !== 0) {
            value.textContent = currentValue + change;
            value.style.animation = 'pulse 0.5s ease-in-out';
            setTimeout(() => {
                value.style.animation = '';
            }, 500);
        }
    });
}

function refreshQueue() {
    const refreshBtn = event.target;
    const originalContent = refreshBtn.innerHTML;
    
    refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
    refreshBtn.disabled = true;

    setTimeout(() => {
        refreshBtn.innerHTML = originalContent;
        refreshBtn.disabled = false;
        showNotification('Queue refreshed successfully', 'success');
        
        // Simulate new queue items
        const queueList = document.querySelector('.queue-list');
        const newItem = document.createElement('div');
        newItem.className = 'queue-item high';
        newItem.innerHTML = `
            <div class="queue-priority">
                <i class="fas fa-exclamation-circle"></i>
            </div>
            <div class="queue-content">
                <h4>New Issue Reported</h4>
                <p>Traffic light malfunction - Intersection of Main & 1st</p>
                <span class="queue-time">Just now</span>
            </div>
            <div class="queue-actions">
                <button class="btn-assign">Assign</button>
            </div>
        `;
        queueList.insertBefore(newItem, queueList.firstChild);
        newItem.classList.add('fade-in');
    }, 2000);
}

// Ticket Management Functions
function loadTickets() {
    // Simulate loading tickets
    showNotification('Loading tickets...', 'info');
}

function applyFilters() {
    const statusFilter = document.getElementById('statusFilter')?.value;
    const priorityFilter = document.getElementById('priorityFilter')?.value;
    const categoryFilter = document.getElementById('categoryFilter')?.value;

    showNotification(`Filters applied: Status=${statusFilter}, Priority=${priorityFilter}, Category=${categoryFilter}`, 'success');
    
    // Here you would implement actual filtering logic
    filterTicketRows(statusFilter, priorityFilter, categoryFilter);
}

function filterTicketRows(status, priority, category) {
    const rows = document.querySelectorAll('.ticket-row');
    
    rows.forEach(row => {
        let show = true;
        
        if (status !== 'all') {
            const rowStatus = row.querySelector('.status').textContent.toLowerCase().replace(' ', '-');
            if (rowStatus !== status) show = false;
        }
        
        if (priority !== 'all') {
            const rowPriority = row.querySelector('.priority').textContent.toLowerCase();
            if (rowPriority !== priority) show = false;
        }
        
        if (category !== 'all') {
            const rowCategory = row.cells[3].textContent.toLowerCase();
            if (!rowCategory.includes(category)) show = false;
        }
        
        row.style.display = show ? '' : 'none';
    });
}

function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.ticket-row input[type="checkbox"]');
    const bulkButtons = document.querySelectorAll('.bulk-buttons button');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
    
    // Enable/disable bulk action buttons
    bulkButtons.forEach(button => {
        button.disabled = !selectAll.checked;
    });
}

function viewTicket(ticketId) {
    showModal('Ticket Details', `
        <div class="ticket-details">
            <div class="ticket-header">
                <h3>Ticket #${ticketId}</h3>
                <span class="priority urgent">Urgent</span>
            </div>
            <div class="ticket-info">
                <div class="info-group">
                    <label>Subject:</label>
                    <p>Water main break on Main Street</p>
                </div>
                <div class="info-group">
                    <label>Description:</label>
                    <p>Large water main break causing flooding and road closure. Multiple citizen reports received.</p>
                </div>
                <div class="info-group">
                    <label>Location:</label>
                    <p>Main Street & Oak Avenue</p>
                </div>
                <div class="info-group">
                    <label>Reporter:</label>
                    <p>John Smith (555-0123)</p>
                </div>
                <div class="info-group">
                    <label>Created:</label>
                    <p>2 minutes ago</p>
                </div>
            </div>
            <div class="ticket-actions">
                <button class="btn-primary" onclick="assignTicket('${ticketId}')">Assign Ticket</button>
                <button class="btn-secondary" onclick="escalateTicket('${ticketId}')">Escalate</button>
            </div>
        </div>
    `);
}

function assignTicket(ticketId) {
    showModal('Assign Ticket', `
        <div class="assign-form">
            <div class="form-group">
                <label>Assign to:</label>
                <select id="assignTo">
                    <option value="">Select team member</option>
                    <option value="john">John Smith - Water Dept</option>
                    <option value="mike">Mike Johnson - Infrastructure</option>
                    <option value="sarah">Sarah Davis - Emergency Response</option>
                </select>
            </div>
            <div class="form-group">
                <label>Priority:</label>
                <select id="assignPriority">
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>
            </div>
            <div class="form-group">
                <label>Notes:</label>
                <textarea id="assignNotes" placeholder="Add assignment notes..."></textarea>
            </div>
            <button class="btn-primary" onclick="confirmAssignment('${ticketId}')">Assign Ticket</button>
        </div>
    `);
}

function confirmAssignment(ticketId) {
    const assignTo = document.getElementById('assignTo').value;
    const priority = document.getElementById('assignPriority').value;
    const notes = document.getElementById('assignNotes').value;

    if (!assignTo) {
        showNotification('Please select a team member', 'error');
        return;
    }

    showNotification(`Ticket #${ticketId} assigned successfully`, 'success');
    closeModal();
    
    // Update the ticket row in the table
    updateTicketRow(ticketId, 'assigned', assignTo);
}

function updateTicketRow(ticketId, status, assignedTo) {
    const rows = document.querySelectorAll('.ticket-row');
    rows.forEach(row => {
        const id = row.cells[1].textContent;
        if (id === `#${ticketId}`) {
            row.querySelector('.status').textContent = status.charAt(0).toUpperCase() + status.slice(1);
            row.querySelector('.status').className = `status ${status}`;
            row.cells[6].textContent = assignedTo || 'Unassigned';
        }
    });
}

function editTicket(ticketId) {
    showNotification(`Edit ticket #${ticketId} functionality coming soon!`, 'info');
}

function updateStatus(ticketId) {
    showNotification(`Update status for ticket #${ticketId} functionality coming soon!`, 'info');
}

function escalateTicket(ticketId) {
    showNotification(`Ticket #${ticketId} escalated to supervisor`, 'success');
    closeModal();
}

// Search Function
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    
    if (currentSection === 'tickets') {
        const rows = document.querySelectorAll('.ticket-row');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(query) ? '' : 'none';
        });
    }
    
    // Add search functionality for other sections as needed
}

// Real-time Updates
function startRealTimeUpdates() {
    // Update dashboard every 30 seconds
    setInterval(() => {
        if (currentSection === 'dashboard') {
            updateDashboardData();
        }
    }, 30000);

    // Simulate new notifications
    setInterval(() => {
        if (Math.random() > 0.7) { // 30% chance
            addNewNotification();
        }
    }, 60000); // Every minute
}

function addNewNotification() {
    const notifications = [
        { icon: 'fas fa-ticket-alt', text: 'New ticket submitted', time: 'Just now' },
        { icon: 'fas fa-check-circle', text: 'Ticket resolved', time: 'Just now' },
        { icon: 'fas fa-user-plus', text: 'Ticket assigned', time: 'Just now' }
    ];

    const notification = notifications[Math.floor(Math.random() * notifications.length)];
    const notificationsList = document.querySelector('.notifications-list');
    
    const newNotification = document.createElement('div');
    newNotification.className = 'notification-item';
    newNotification.innerHTML = `
        <i class="${notification.icon}"></i>
        <div>
            <p>${notification.text}</p>
            <small>${notification.time}</small>
        </div>
    `;
    
    notificationsList.insertBefore(newNotification, notificationsList.firstChild);
    
    // Update notification badge
    const badge = document.querySelector('.notification-badge');
    const currentCount = parseInt(badge.textContent);
    badge.textContent = currentCount + 1;
    
    // Animate the new notification
    newNotification.classList.add('fade-in');
}

// Modal Functions
function showModal(title, content) {
    const overlay = document.getElementById('modalOverlay');
    overlay.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="close-btn" onclick="closeModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-content">
                ${content}
            </div>
        </div>
    `;
    overlay.classList.add('active');
    
    // Add modal styles if not already added
    if (!document.querySelector('#modalStyles')) {
        const modalStyles = document.createElement('style');
        modalStyles.id = 'modalStyles';
        modalStyles.textContent = `
            .modal {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--white);
                border-radius: 15px;
                box-shadow: 0 25px 80px rgba(30, 64, 175, 0.3);
                max-width: 600px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                z-index: 1001;
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 1.5rem;
                border-bottom: 1px solid var(--border-color);
            }
            .modal-header h2 {
                color: var(--dark-blue);
                font-size: 1.3rem;
            }
            .close-btn {
                background: none;
                border: none;
                color: var(--gray);
                cursor: pointer;
                padding: 5px;
                border-radius: 5px;
                transition: background 0.3s ease;
            }
            .close-btn:hover {
                background: var(--light-gray);
            }
            .modal-content {
                padding: 1.5rem;
            }
            .form-group {
                margin-bottom: 1rem;
            }
            .form-group label {
                display: block;
                margin-bottom: 0.5rem;
                color: var(--dark-blue);
                font-weight: 500;
            }
            .form-group input,
            .form-group select,
            .form-group textarea {
                width: 100%;
                padding: 10px 12px;
                border: 2px solid var(--border-color);
                border-radius: 8px;
                font-size: 0.9rem;
                outline: none;
                transition: border-color 0.3s ease;
            }
            .form-group textarea {
                min-height: 80px;
                resize: vertical;
            }
            .form-group input:focus,
            .form-group select:focus,
            .form-group textarea:focus {
                border-color: var(--primary-blue);
            }
            .ticket-details {
                max-width: 100%;
            }
            .ticket-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid var(--border-color);
            }
            .ticket-header h3 {
                color: var(--dark-blue);
                font-size: 1.2rem;
            }
            .info-group {
                margin-bottom: 1rem;
            }
            .info-group label {
                font-weight: 600;
                color: var(--dark-blue);
                margin-bottom: 0.5rem;
            }
            .info-group p {
                color: var(--dark-gray);
                margin: 0;
            }
            .ticket-actions {
                display: flex;
                gap: 1rem;
                margin-top: 2rem;
                padding-top: 1rem;
                border-top: 1px solid var(--border-color);
            }
        `;
        document.head.appendChild(modalStyles);
    }
}

function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('active');
}

// Utility Functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add notification styles if not already added
    if (!document.querySelector('#notificationStyles')) {
        const notificationStyles = document.createElement('style');
        notificationStyles.id = 'notificationStyles';
        notificationStyles.textContent = `
            .notification {
                position: fixed;
                top: 90px;
                right: 2rem;
                background: var(--white);
                color: var(--dark-gray);
                padding: 1rem 1.5rem;
                border-radius: 10px;
                box-shadow: 0 10px 30px rgba(30, 64, 175, 0.2);
                z-index: 1002;
                display: flex;
                align-items: center;
                gap: 10px;
                max-width: 300px;
                transform: translateX(100%);
                transition: transform 0.3s ease;
                border-left: 4px solid var(--primary-blue);
            }
            .notification.success {
                border-left-color: var(--success-green);
            }
            .notification.error {
                border-left-color: var(--danger-red);
            }
            .notification i {
                color: var(--primary-blue);
            }
            .notification.success i {
                color: var(--success-green);
            }
            .notification.error i {
                color: var(--danger-red);
            }
        `;
        document.head.appendChild(notificationStyles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

function animateElements() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.kpi-card, .dashboard-widget, .queue-item').forEach(el => {
        observer.observe(el);
    });
}

// Add CSS animation for pulse effect
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(style);
