// Global variables
let isRecording = false;
let recognition = null;
let ttsEnabled = true;
let highContrastMode = false;
let textSizeLevel = 0;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    initializeVoiceRecognition();
    animateElements();
});

function initializeApp() {
    // Add entrance animations
    setTimeout(() => {
        document.querySelector('.left-rail').classList.add('slide-in-left');
        document.querySelector('.main-content').classList.add('fade-in');
    }, 100);

    // Animate smart cards
    const smartCards = document.querySelectorAll('.smart-card');
    smartCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('bounce-in');
        }, 200 + (index * 100));
    });

    // Animate service items
    const serviceItems = document.querySelectorAll('.service-item');
    serviceItems.forEach((item, index) => {
        setTimeout(() => {
            item.classList.add('fade-in');
        }, 500 + (index * 50));
    });
}

function setupEventListeners() {
    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    searchInput.addEventListener('input', handleSearch);

    // Language switcher
    const languageSelect = document.getElementById('languageSelect');
    languageSelect.addEventListener('change', changeLanguage);

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.notifications') && !e.target.closest('.notifications-panel')) {
            closeNotifications();
        }
        if (!e.target.closest('.profile-menu') && !e.target.closest('.profile-menu-dropdown')) {
            closeProfileMenu();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            document.querySelector('.search-bar input').focus();
        }
        if (e.key === 'Escape') {
            closeModal();
            closeNotifications();
            closeProfileMenu();
        }
    });
}

// Voice Recognition
function initializeVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = function() {
            document.getElementById('voiceStatus').textContent = 'Listening...';
        };

        recognition.onresult = function(event) {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            document.getElementById('liveTranscript').innerHTML = `<p>${transcript}</p>`;
            
            if (event.results[event.results.length - 1].isFinal) {
                processVoiceCommand(transcript);
            }
        };

        recognition.onerror = function(event) {
            document.getElementById('voiceStatus').textContent = 'Error occurred';
            stopRecording();
        };

        recognition.onend = function() {
            if (isRecording) {
                recognition.start(); // Restart if still recording
            }
        };
    } else {
        document.getElementById('voiceStatus').textContent = 'Voice recognition not supported';
    }
}

function toggleVoiceRecording() {
    const micBtn = document.getElementById('micBtn');
    
    if (!isRecording) {
        startRecording();
    } else {
        stopRecording();
    }
}

function startRecording() {
    if (recognition) {
        isRecording = true;
        recognition.start();
        document.getElementById('micBtn').classList.add('recording');
        document.getElementById('voiceStatus').textContent = 'Listening...';
        showNotification('Voice recording started');
    }
}

function stopRecording() {
    if (recognition) {
        isRecording = false;
        recognition.stop();
        document.getElementById('micBtn').classList.remove('recording');
        document.getElementById('voiceStatus').textContent = 'Click to speak';
    }
}

function processVoiceCommand(transcript) {
    const command = transcript.toLowerCase().trim();
    
    if (command.includes('report issue') || command.includes('report problem')) {
        openReportIssue();
        speak('Opening report issue form');
    } else if (command.includes('pay bill') || command.includes('payment')) {
        openPayBill();
        speak('Opening payment portal');
    } else if (command.includes('track complaint') || command.includes('track request')) {
        openTrackComplaint();
        speak('Opening request tracking');
    } else if (command.includes('certificate')) {
        openRequestCertificate();
        speak('Opening certificate request');
    } else if (command.includes('appointment')) {
        openBookAppointment();
        speak('Opening appointment booking');
    } else if (command.includes('help')) {
        showNotification('Voice commands: "report issue", "pay bill", "track complaint", "certificate", "appointment"');
        speak('Available voice commands include report issue, pay bill, track complaint, certificate, and appointment');
    } else {
        speak('Command not recognized. Say "help" for available commands.');
    }
}

function speak(text) {
    if (ttsEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
    }
}

function toggleTTS() {
    ttsEnabled = !ttsEnabled;
    const ttsBtn = document.querySelector('.tts-toggle');
    if (ttsEnabled) {
        ttsBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        showNotification('Text-to-speech enabled');
    } else {
        ttsBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        showNotification('Text-to-speech disabled');
    }
}

// Navigation Functions
function toggleNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.classList.toggle('active');
}

function closeNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.classList.remove('active');
}

function toggleProfileMenu() {
    const menu = document.getElementById('profileMenu');
    menu.classList.toggle('active');
}

function closeProfileMenu() {
    const menu = document.getElementById('profileMenu');
    menu.classList.remove('active');
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const serviceItems = document.querySelectorAll('.service-item');
    
    serviceItems.forEach(item => {
        const title = item.querySelector('h4').textContent.toLowerCase();
        const description = item.querySelector('p').textContent.toLowerCase();
        
        if (title.includes(query) || description.includes(query)) {
            item.style.display = 'block';
            item.classList.add('fade-in');
        } else {
            item.style.display = query === '' ? 'block' : 'none';
        }
    });
}

function changeLanguage(e) {
    const language = e.target.value;
    showNotification(`Language changed to ${language === 'en' ? 'English' : language === 'es' ? 'Spanish' : 'French'}`);
    // Here you would implement actual language switching
}

// Quick Action Functions
function openReportIssue() {
    showModal('Report Issue Wizard', `
        <div class="report-wizard">
            <div class="wizard-progress">
                <div class="progress-step active">1</div>
                <div class="progress-line"></div>
                <div class="progress-step">2</div>
                <div class="progress-line"></div>
                <div class="progress-step">3</div>
                <div class="progress-line"></div>
                <div class="progress-step">4</div>
            </div>

            <div class="wizard-step active" id="step1">
                <h3>Step 1: Select Category</h3>
                <div class="category-grid">
                    <button class="category-btn" onclick="selectCategory('pothole', 'Pothole/Road Damage')">
                        <i class="fas fa-road"></i>
                        <span>Pothole</span>
                    </button>
                    <button class="category-btn" onclick="selectCategory('streetlight', 'Street Light Issue')">
                        <i class="fas fa-lightbulb"></i>
                        <span>Street Light</span>
                    </button>
                    <button class="category-btn" onclick="selectCategory('water', 'Water/Sewer Issue')">
                        <i class="fas fa-tint"></i>
                        <span>Water Issue</span>
                    </button>
                    <button class="category-btn" onclick="selectCategory('noise', 'Noise Complaint')">
                        <i class="fas fa-volume-up"></i>
                        <span>Noise Complaint</span>
                    </button>
                    <button class="category-btn" onclick="selectCategory('trash', 'Waste Management')">
                        <i class="fas fa-trash"></i>
                        <span>Trash/Recycling</span>
                    </button>
                    <button class="category-btn" onclick="selectCategory('other', 'Other Issue')">
                        <i class="fas fa-question-circle"></i>
                        <span>Other</span>
                    </button>
                </div>
            </div>

            <div class="wizard-step" id="step2">
                <h3>Step 2: Location Details</h3>
                <div class="location-form">
                    <div class="form-group">
                        <label>Address or Intersection</label>
                        <input type="text" id="issueAddress" placeholder="Enter address or nearest intersection">
                        <button class="location-btn" onclick="getCurrentLocation()">
                            <i class="fas fa-map-marker-alt"></i>
                            Use Current Location
                        </button>
                    </div>
                    <div class="form-group">
                        <label>Landmark (Optional)</label>
                        <input type="text" id="issueLandmark" placeholder="Near school, park, etc.">
                    </div>
                    <div class="map-placeholder">
                        <i class="fas fa-map"></i>
                        <p>Interactive map will appear here</p>
                    </div>
                </div>
                <div class="wizard-navigation">
                    <button class="btn-secondary" onclick="previousStep()">Previous</button>
                    <button class="btn-primary" onclick="nextStep()">Next</button>
                </div>
            </div>

            <div class="wizard-step" id="step3">
                <h3>Step 3: Description & Photos</h3>
                <div class="description-form">
                    <div class="form-group">
                        <label>Describe the Issue</label>
                        <textarea id="issueDescription" placeholder="Please provide details about the issue..." rows="4"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Upload Photos (Optional)</label>
                        <div class="file-upload">
                            <input type="file" id="issuePhotos" multiple accept="image/*" style="display: none;">
                            <button class="upload-btn" onclick="document.getElementById('issuePhotos').click()">
                                <i class="fas fa-camera"></i>
                                Add Photos
                            </button>
                            <div class="photo-preview" id="photoPreview"></div>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Priority Level</label>
                        <select id="issuePriority">
                            <option value="low">Low - Can wait a few days</option>
                            <option value="medium" selected>Medium - Should be addressed soon</option>
                            <option value="high">High - Needs immediate attention</option>
                            <option value="urgent">Urgent - Safety hazard</option>
                        </select>
                    </div>
                </div>
                <div class="wizard-navigation">
                    <button class="btn-secondary" onclick="previousStep()">Previous</button>
                    <button class="btn-primary" onclick="nextStep()">Next</button>
                </div>
            </div>

            <div class="wizard-step" id="step4">
                <h3>Step 4: Review & Submit</h3>
                <div class="issue-preview">
                    <div class="preview-section">
                        <h4>Category</h4>
                        <p id="previewCategory">-</p>
                    </div>
                    <div class="preview-section">
                        <h4>Location</h4>
                        <p id="previewLocation">-</p>
                    </div>
                    <div class="preview-section">
                        <h4>Description</h4>
                        <p id="previewDescription">-</p>
                    </div>
                    <div class="preview-section">
                        <h4>Priority</h4>
                        <p id="previewPriority">-</p>
                    </div>
                </div>
                <div class="submission-options">
                    <label class="checkbox-label">
                        <input type="checkbox" id="anonymousSubmission">
                        <span class="checkmark"></span>
                        Submit anonymously (no contact information will be shared)
                    </label>
                    <label class="checkbox-label">
                        <input type="checkbox" id="emailUpdates" checked>
                        <span class="checkmark"></span>
                        Receive email updates about this issue
                    </label>
                </div>
                <div class="wizard-navigation">
                    <button class="btn-secondary" onclick="previousStep()">Previous</button>
                    <button class="btn-primary" onclick="submitIssue()">
                        <i class="fas fa-paper-plane"></i>
                        Submit Issue
                    </button>
                </div>
            </div>
        </div>
    `);
    speak('Report issue wizard opened. Please select a category.');
}

function openTrackComplaint() {
    showModal('Track & Manage Requests', `
        <div class="track-requests">
            <div class="track-tabs">
                <button class="tab-btn active" onclick="showTrackTab('search')">Search Request</button>
                <button class="tab-btn" onclick="showTrackTab('my-requests')">My Requests</button>
            </div>

            <div class="tab-content active" id="search-tab">
                <div class="search-form">
                    <div class="form-group">
                        <label>Request ID</label>
                        <input type="text" placeholder="Enter your request ID (e.g., ISS-123456)" id="requestId">
                    </div>
                    <div class="form-group">
                        <label>Phone Number (Optional)</label>
                        <input type="tel" placeholder="Enter your phone number for verification" id="phoneNumber">
                    </div>
                    <button class="btn-primary" onclick="trackRequest()">
                        <i class="fas fa-search"></i>
                        Track Request
                    </button>
                </div>

                <div class="request-result" id="requestResult" style="display: none;">
                    <div class="result-header">
                        <h4>Request Details</h4>
                        <span class="request-status" id="resultStatus">In Progress</span>
                    </div>
                    <div class="result-content">
                        <div class="detail-row">
                            <span class="label">Request ID:</span>
                            <span class="value" id="resultId">-</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Category:</span>
                            <span class="value" id="resultCategory">-</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Location:</span>
                            <span class="value" id="resultLocation">-</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Submitted:</span>
                            <span class="value" id="resultDate">-</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Last Update:</span>
                            <span class="value" id="resultUpdate">-</span>
                        </div>
                    </div>

                    <div class="progress-timeline">
                        <div class="timeline-item completed">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <h5>Request Submitted</h5>
                                <p>Your request has been received and assigned a tracking number.</p>
                                <small>March 10, 2024 - 2:30 PM</small>
                            </div>
                        </div>
                        <div class="timeline-item completed">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <h5>Under Review</h5>
                                <p>Request is being reviewed by the appropriate department.</p>
                                <small>March 10, 2024 - 4:15 PM</small>
                            </div>
                        </div>
                        <div class="timeline-item active">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <h5>Work Assigned</h5>
                                <p>Field team has been assigned and will address the issue.</p>
                                <small>March 11, 2024 - 9:00 AM</small>
                            </div>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <h5>Work in Progress</h5>
                                <p>Field team is working on resolving the issue.</p>
                                <small>Estimated: March 12, 2024</small>
                            </div>
                        </div>
                        <div class="timeline-item">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <h5>Completed</h5>
                                <p>Issue has been resolved and request is closed.</p>
                                <small>Estimated completion</small>
                            </div>
                        </div>
                    </div>

                    <div class="request-actions">
                        <button class="btn-secondary" onclick="addComment()">
                            <i class="fas fa-comment"></i>
                            Add Comment
                        </button>
                        <button class="btn-secondary" onclick="uploadAdditional()">
                            <i class="fas fa-upload"></i>
                            Upload Files
                        </button>
                        <button class="btn-secondary" onclick="escalateRequest()">
                            <i class="fas fa-exclamation-triangle"></i>
                            Escalate
                        </button>
                        <button class="btn-primary" onclick="rateService()">
                            <i class="fas fa-star"></i>
                            Rate Service
                        </button>
                    </div>
                </div>
            </div>

            <div class="tab-content" id="my-requests-tab">
                <div class="requests-list">
                    <div class="list-filters">
                        <select id="statusFilter">
                            <option value="all">All Statuses</option>
                            <option value="open">Open</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                        </select>
                        <select id="categoryFilter">
                            <option value="all">All Categories</option>
                            <option value="pothole">Pothole</option>
                            <option value="streetlight">Street Light</option>
                            <option value="water">Water Issue</option>
                            <option value="noise">Noise</option>
                        </select>
                    </div>

                    <div class="request-cards">
                        <div class="request-card">
                            <div class="card-header">
                                <span class="request-id">ISS-123456</span>
                                <span class="status in-progress">In Progress</span>
                            </div>
                            <div class="card-content">
                                <h4>Pothole on Main Street</h4>
                                <p>Large pothole causing vehicle damage near intersection</p>
                                <div class="card-meta">
                                    <span><i class="fas fa-map-marker-alt"></i> Main St & Oak Ave</span>
                                    <span><i class="fas fa-calendar"></i> 3 days ago</span>
                                </div>
                            </div>
                            <div class="card-actions">
                                <button class="btn-sm" onclick="viewRequestDetails('ISS-123456')">View Details</button>
                                <button class="btn-sm" onclick="addComment('ISS-123456')">Comment</button>
                            </div>
                        </div>

                        <div class="request-card">
                            <div class="card-header">
                                <span class="request-id">ISS-123455</span>
                                <span class="status resolved">Resolved</span>
                            </div>
                            <div class="card-content">
                                <h4>Street Light Outage</h4>
                                <p>Street light not working, safety concern</p>
                                <div class="card-meta">
                                    <span><i class="fas fa-map-marker-alt"></i> Elm Street</span>
                                    <span><i class="fas fa-calendar"></i> 1 week ago</span>
                                </div>
                            </div>
                            <div class="card-actions">
                                <button class="btn-sm" onclick="viewRequestDetails('ISS-123455')">View Details</button>
                                <button class="btn-sm" onclick="rateService('ISS-123455')">Rate</button>
                            </div>
                        </div>

                        <div class="request-card">
                            <div class="card-header">
                                <span class="request-id">ISS-123454</span>
                                <span class="status closed">Closed</span>
                            </div>
                            <div class="card-content">
                                <h4>Noise Complaint</h4>
                                <p>Construction noise during restricted hours</p>
                                <div class="card-meta">
                                    <span><i class="fas fa-map-marker-alt"></i> Pine Avenue</span>
                                    <span><i class="fas fa-calendar"></i> 2 weeks ago</span>
                                </div>
                            </div>
                            <div class="card-actions">
                                <button class="btn-sm" onclick="viewRequestDetails('ISS-123454')">View Details</button>
                                <button class="btn-sm" onclick="reopenRequest('ISS-123454')">Reopen</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `);
    speak('Request tracking opened. You can search for a specific request or view all your requests.');
}

function openPayBill() {
    showModal('Pay Bills', `
        <div class="payment-form">
            <div class="bill-list">
                <div class="bill-item-modal">
                    <div class="bill-info">
                        <h4>Water Bill</h4>
                        <p>Due: March 15, 2024</p>
                    </div>
                    <div class="bill-amount">$89.50</div>
                    <button class="pay-btn" onclick="payBill('water', 89.50)">Pay Now</button>
                </div>
                <div class="bill-item-modal">
                    <div class="bill-info">
                        <h4>Waste Management</h4>
                        <p>Due: March 20, 2024</p>
                    </div>
                    <div class="bill-amount">$45.00</div>
                    <button class="pay-btn" onclick="payBill('waste', 45.00)">Pay Now</button>
                </div>
            </div>
        </div>
    `);
    speak('Payment portal opened. Select a bill to pay.');
}

function openRequestCertificate() {
    showModal('Request Certificate', `
        <div class="certificate-form">
            <div class="form-group">
                <label>Certificate Type</label>
                <select id="certificateType">
                    <option value="birth">Birth Certificate</option>
                    <option value="death">Death Certificate</option>
                    <option value="marriage">Marriage Certificate</option>
                    <option value="residence">Residence Certificate</option>
                </select>
            </div>
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" placeholder="Enter full name" id="fullName">
            </div>
            <div class="form-group">
                <label>Date of Birth</label>
                <input type="date" id="dateOfBirth">
            </div>
            <button class="btn-primary" onclick="requestCertificate()">Submit Request</button>
        </div>
    `);
    speak('Certificate request form opened. Please fill in the required information.');
}

function openBookAppointment() {
    showModal('Book Appointment', `
        <div class="appointment-form">
            <div class="form-group">
                <label>Department</label>
                <select id="department">
                    <option value="permits">Building Permits</option>
                    <option value="tax">Tax Office</option>
                    <option value="social">Social Services</option>
                    <option value="health">Health Department</option>
                </select>
            </div>
            <div class="form-group">
                <label>Preferred Date</label>
                <input type="date" id="appointmentDate" min="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
                <label>Preferred Time</label>
                <select id="appointmentTime">
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                </select>
            </div>
            <button class="btn-primary" onclick="bookAppointment()">Book Appointment</button>
        </div>
    `);
    speak('Appointment booking opened. Please select a department and preferred time.');
}

// Service Functions
function openService(serviceType) {
    const services = {
        'report-issue': () => openReportIssue(),
        'certificates': () => openRequestCertificate(),
        'payments': () => openPayBill(),
        'appointments': () => openBookAppointment(),
        'permits': () => showNotification('Permits service coming soon!'),
        'voting': () => showNotification('Voting information service coming soon!')
    };

    if (services[serviceType]) {
        services[serviceType]();
    }
}

// Accessibility Functions
function toggleHighContrast() {
    highContrastMode = !highContrastMode;
    document.body.classList.toggle('high-contrast', highContrastMode);
    showNotification(highContrastMode ? 'High contrast mode enabled' : 'High contrast mode disabled');
    speak(highContrastMode ? 'High contrast mode enabled' : 'High contrast mode disabled');
}

function increaseTextSize() {
    textSizeLevel = Math.min(textSizeLevel + 1, 3);
    document.body.className = document.body.className.replace(/text-size-\d+/g, '');
    if (textSizeLevel > 0) {
        document.body.classList.add(`text-size-${textSizeLevel}`);
    }
    showNotification(`Text size ${textSizeLevel === 0 ? 'normal' : 'increased level ' + textSizeLevel}`);
    speak(`Text size ${textSizeLevel === 0 ? 'normal' : 'increased'}`);
}

function toggleScreenReader() {
    const isEnabled = document.body.classList.toggle('screen-reader-enabled');
    showNotification(isEnabled ? 'Screen reader mode enabled' : 'Screen reader mode disabled');
    speak(isEnabled ? 'Screen reader mode enabled' : 'Screen reader mode disabled');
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
                max-width: 500px;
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
            .form-group select {
                width: 100%;
                padding: 10px 12px;
                border: 2px solid var(--border-color);
                border-radius: 8px;
                font-size: 0.9rem;
                outline: none;
                transition: border-color 0.3s ease;
            }
            .form-group input:focus,
            .form-group select:focus {
                border-color: var(--primary-blue);
            }
            .btn-primary {
                background: linear-gradient(135deg, var(--primary-blue), var(--light-blue));
                color: var(--white);
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                transition: all 0.3s ease;
                width: 100%;
                margin-top: 1rem;
            }
            .btn-primary:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(30, 64, 175, 0.3);
            }
            .category-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 1rem;
                margin-top: 1rem;
            }
            .category-btn {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 8px;
                padding: 1.5rem 1rem;
                background: var(--light-gray);
                border: 2px solid var(--border-color);
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .category-btn:hover {
                border-color: var(--primary-blue);
                background: rgba(30, 64, 175, 0.05);
            }
            .category-btn i {
                font-size: 2rem;
                color: var(--primary-blue);
            }
            .bill-item-modal {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 1rem;
                background: var(--light-gray);
                border-radius: 8px;
                margin-bottom: 1rem;
            }
            .bill-amount {
                font-size: 1.2rem;
                font-weight: 600;
                color: var(--danger-red);
            }
            .pay-btn {
                background: var(--success-green);
                color: var(--white);
                border: none;
                padding: 8px 16px;
                border-radius: 6px;
                cursor: pointer;
                transition: background 0.3s ease;
            }
            .pay-btn:hover {
                background: #059669;
            }
            .wizard-progress {
                display: flex;
                align-items: center;
                justify-content: center;
                margin-bottom: 2rem;
                padding: 1rem 0;
            }
            .progress-step {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: var(--border-color);
                color: var(--gray);
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 600;
                transition: all 0.3s ease;
            }
            .progress-step.active {
                background: var(--primary-blue);
                color: var(--white);
            }
            .progress-step.completed {
                background: var(--success-green);
                color: var(--white);
            }
            .progress-line {
                width: 60px;
                height: 2px;
                background: var(--border-color);
                margin: 0 10px;
            }
            .wizard-step {
                display: none;
                min-height: 400px;
            }
            .wizard-step.active {
                display: block;
            }
            .wizard-navigation {
                display: flex;
                justify-content: space-between;
                margin-top: 2rem;
                padding-top: 1rem;
                border-top: 1px solid var(--border-color);
            }
            .category-btn.selected {
                border-color: var(--primary-blue);
                background: rgba(30, 64, 175, 0.1);
            }
            .location-form .form-group {
                position: relative;
            }
            .location-btn {
                position: absolute;
                right: 10px;
                top: 32px;
                background: var(--primary-blue);
                color: var(--white);
                border: none;
                padding: 8px 12px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 0.8rem;
                transition: background 0.3s ease;
            }
            .location-btn:hover {
                background: var(--dark-blue);
            }
            .map-placeholder {
                height: 200px;
                background: var(--light-gray);
                border: 2px dashed var(--border-color);
                border-radius: 8px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                color: var(--gray);
                margin-top: 1rem;
            }
            .map-placeholder i {
                font-size: 2rem;
                margin-bottom: 0.5rem;
            }
            .file-upload {
                border: 2px dashed var(--border-color);
                border-radius: 8px;
                padding: 2rem;
                text-align: center;
                transition: border-color 0.3s ease;
            }
            .file-upload:hover {
                border-color: var(--primary-blue);
            }
            .upload-btn {
                background: var(--primary-blue);
                color: var(--white);
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                margin: 0 auto;
                transition: background 0.3s ease;
            }
            .upload-btn:hover {
                background: var(--dark-blue);
            }
            .photo-preview {
                display: flex;
                gap: 10px;
                margin-top: 1rem;
                flex-wrap: wrap;
            }
            .issue-preview {
                background: var(--light-gray);
                border-radius: 8px;
                padding: 1.5rem;
                margin-bottom: 1.5rem;
            }
            .preview-section {
                margin-bottom: 1rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid var(--border-color);
            }
            .preview-section:last-child {
                border-bottom: none;
                margin-bottom: 0;
            }
            .preview-section h4 {
                color: var(--dark-blue);
                margin-bottom: 0.5rem;
                font-size: 0.9rem;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .preview-section p {
                color: var(--dark-gray);
                margin: 0;
            }
            .submission-options {
                margin-bottom: 1.5rem;
            }
            .checkbox-label {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 1rem;
                cursor: pointer;
                font-size: 0.9rem;
            }
            .checkbox-label input[type="checkbox"] {
                width: 18px;
                height: 18px;
            }
            .track-tabs {
                display: flex;
                border-bottom: 2px solid var(--border-color);
                margin-bottom: 2rem;
            }
            .tab-btn {
                background: none;
                border: none;
                padding: 12px 24px;
                cursor: pointer;
                font-weight: 500;
                color: var(--gray);
                border-bottom: 2px solid transparent;
                transition: all 0.3s ease;
            }
            .tab-btn.active {
                color: var(--primary-blue);
                border-bottom-color: var(--primary-blue);
            }
            .tab-content {
                display: none;
            }
            .tab-content.active {
                display: block;
            }
            .request-result {
                background: var(--light-gray);
                border-radius: 12px;
                padding: 1.5rem;
                margin-top: 2rem;
            }
            .result-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid var(--border-color);
            }
            .result-header h4 {
                color: var(--dark-blue);
                font-size: 1.2rem;
            }
            .request-status {
                padding: 6px 12px;
                border-radius: 20px;
                font-size: 0.8rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            .request-status.in-progress {
                background: rgba(59, 130, 246, 0.2);
                color: var(--primary-blue);
            }
            .request-status.resolved {
                background: rgba(16, 185, 129, 0.2);
                color: var(--success-green);
            }
            .request-status.closed {
                background: rgba(107, 114, 128, 0.2);
                color: var(--gray);
            }
            .detail-row {
                display: flex;
                justify-content: space-between;
                padding: 8px 0;
                border-bottom: 1px solid var(--border-color);
            }
            .detail-row:last-child {
                border-bottom: none;
            }
            .detail-row .label {
                font-weight: 600;
                color: var(--dark-blue);
            }
            .detail-row .value {
                color: var(--dark-gray);
            }
            .progress-timeline {
                margin: 2rem 0;
            }
            .timeline-item {
                display: flex;
                gap: 1rem;
                margin-bottom: 2rem;
                position: relative;
            }
            .timeline-item:not(:last-child)::after {
                content: '';
                position: absolute;
                left: 15px;
                top: 40px;
                width: 2px;
                height: calc(100% + 1rem);
                background: var(--border-color);
            }
            .timeline-item.completed::after {
                background: var(--success-green);
            }
            .timeline-item.active::after {
                background: var(--primary-blue);
            }
            .timeline-dot {
                width: 30px;
                height: 30px;
                border-radius: 50%;
                background: var(--border-color);
                border: 3px solid var(--white);
                flex-shrink: 0;
                margin-top: 5px;
            }
            .timeline-item.completed .timeline-dot {
                background: var(--success-green);
            }
            .timeline-item.active .timeline-dot {
                background: var(--primary-blue);
            }
            .timeline-content h5 {
                color: var(--dark-blue);
                margin-bottom: 0.5rem;
            }
            .timeline-content p {
                color: var(--dark-gray);
                margin-bottom: 0.5rem;
                font-size: 0.9rem;
            }
            .timeline-content small {
                color: var(--gray);
                font-size: 0.8rem;
            }
            .request-actions {
                display: flex;
                gap: 1rem;
                margin-top: 2rem;
                padding-top: 1.5rem;
                border-top: 1px solid var(--border-color);
                flex-wrap: wrap;
            }
            .list-filters {
                display: flex;
                gap: 1rem;
                margin-bottom: 1.5rem;
            }
            .list-filters select {
                padding: 8px 12px;
                border: 2px solid var(--border-color);
                border-radius: 6px;
                outline: none;
                font-size: 0.9rem;
            }
            .request-cards {
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }
            .request-card {
                background: var(--white);
                border-radius: 12px;
                padding: 1.5rem;
                box-shadow: 0 4px 20px rgba(30, 64, 175, 0.1);
                transition: all 0.3s ease;
            }
            .request-card:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 30px rgba(30, 64, 175, 0.15);
            }
            .request-card .card-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
            }
            .request-id {
                font-family: monospace;
                font-weight: 600;
                color: var(--primary-blue);
            }
            .request-card .status {
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 0.7rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            .request-card .status.in-progress {
                background: rgba(59, 130, 246, 0.2);
                color: var(--primary-blue);
            }
            .request-card .status.resolved {
                background: rgba(16, 185, 129, 0.2);
                color: var(--success-green);
            }
            .request-card .status.closed {
                background: rgba(107, 114, 128, 0.2);
                color: var(--gray);
            }
            .request-card h4 {
                color: var(--dark-blue);
                margin-bottom: 0.5rem;
            }
            .request-card p {
                color: var(--dark-gray);
                margin-bottom: 1rem;
                font-size: 0.9rem;
            }
            .card-meta {
                display: flex;
                gap: 1rem;
                margin-bottom: 1rem;
                font-size: 0.8rem;
                color: var(--gray);
            }
            .card-meta span {
                display: flex;
                align-items: center;
                gap: 4px;
            }
            .card-actions {
                display: flex;
                gap: 0.5rem;
            }
            .btn-sm {
                background: var(--light-gray);
                color: var(--dark-gray);
                border: 1px solid var(--border-color);
                padding: 6px 12px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 0.8rem;
                transition: all 0.3s ease;
            }
            .btn-sm:hover {
                background: var(--primary-blue);
                color: var(--white);
                border-color: var(--primary-blue);
            }
            .star-rating {
                display: flex;
                justify-content: center;
                gap: 5px;
                margin: 2rem 0 1rem;
            }
            .star {
                font-size: 2rem;
                color: var(--border-color);
                cursor: pointer;
                transition: color 0.3s ease;
            }
            .star:hover,
            .star.selected {
                color: #fbbf24;
            }
            .rating-labels {
                display: flex;
                justify-content: space-between;
                font-size: 0.8rem;
                color: var(--gray);
                margin-bottom: 1.5rem;
            }
            .warning-message {
                background: rgba(245, 158, 11, 0.1);
                border: 1px solid rgba(245, 158, 11, 0.3);
                border-radius: 8px;
                padding: 1rem;
                margin-bottom: 1.5rem;
                display: flex;
                align-items: flex-start;
                gap: 10px;
            }
            .warning-message i {
                color: var(--warning-orange);
                margin-top: 2px;
            }
            .warning-message p {
                color: var(--dark-gray);
                margin: 0;
                font-size: 0.9rem;
            }
            .form-actions {
                display: flex;
                justify-content: flex-end;
                gap: 1rem;
                margin-top: 1.5rem;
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
                top: 100px;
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

    document.querySelectorAll('.smart-card, .service-item').forEach(el => {
        observer.observe(el);
    });
}

function logout() {
    showNotification('Logging out...', 'info');
    setTimeout(() => {
        window.location.href = 'front.html';
    }, 1500);
}

// Wizard Navigation Functions
let currentWizardStep = 1;
let selectedCategory = '';
let selectedCategoryName = '';

function selectCategory(category, categoryName) {
    selectedCategory = category;
    selectedCategoryName = categoryName;

    // Update visual selection
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.closest('.category-btn').classList.add('selected');

    showNotification(`Selected category: ${categoryName}`, 'success');
    speak(`Selected ${categoryName} category`);

    // Auto-advance after selection
    setTimeout(() => {
        nextStep();
    }, 1000);
}

function nextStep() {
    if (currentWizardStep < 4) {
        // Hide current step
        document.getElementById(`step${currentWizardStep}`).classList.remove('active');

        // Update progress
        document.querySelectorAll('.progress-step')[currentWizardStep - 1].classList.add('completed');

        currentWizardStep++;

        // Show next step
        document.getElementById(`step${currentWizardStep}`).classList.add('active');
        document.querySelectorAll('.progress-step')[currentWizardStep - 1].classList.add('active');

        // Update preview if on final step
        if (currentWizardStep === 4) {
            updateIssuePreview();
        }

        speak(`Step ${currentWizardStep} of 4`);
    }
}

function previousStep() {
    if (currentWizardStep > 1) {
        // Hide current step
        document.getElementById(`step${currentWizardStep}`).classList.remove('active');
        document.querySelectorAll('.progress-step')[currentWizardStep - 1].classList.remove('active');

        currentWizardStep--;

        // Show previous step
        document.getElementById(`step${currentWizardStep}`).classList.add('active');

        speak(`Step ${currentWizardStep} of 4`);
    }
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        const btn = event.target;
        const originalContent = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting Location...';
        btn.disabled = true;

        navigator.geolocation.getCurrentPosition(
            function(position) {
                // Simulate reverse geocoding
                setTimeout(() => {
                    document.getElementById('issueAddress').value = '123 Main Street, City, State';
                    btn.innerHTML = originalContent;
                    btn.disabled = false;
                    showNotification('Location detected successfully', 'success');
                }, 1500);
            },
            function(error) {
                btn.innerHTML = originalContent;
                btn.disabled = false;
                showNotification('Unable to get location. Please enter manually.', 'error');
            }
        );
    } else {
        showNotification('Geolocation is not supported by this browser', 'error');
    }
}

function updateIssuePreview() {
    document.getElementById('previewCategory').textContent = selectedCategoryName || 'Not selected';
    document.getElementById('previewLocation').textContent =
        document.getElementById('issueAddress')?.value || 'Not specified';
    document.getElementById('previewDescription').textContent =
        document.getElementById('issueDescription')?.value || 'No description provided';

    const priority = document.getElementById('issuePriority')?.value;
    const priorityText = {
        'low': 'Low - Can wait a few days',
        'medium': 'Medium - Should be addressed soon',
        'high': 'High - Needs immediate attention',
        'urgent': 'Urgent - Safety hazard'
    };
    document.getElementById('previewPriority').textContent = priorityText[priority] || 'Medium';
}

function submitIssue() {
    const btn = event.target;
    const originalContent = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    btn.disabled = true;

    // Simulate submission
    setTimeout(() => {
        const issueId = 'ISS-' + Date.now().toString().slice(-6);
        showNotification(`Issue submitted successfully! Reference ID: ${issueId}`, 'success');
        speak(`Issue submitted successfully. Your reference ID is ${issueId}`);
        closeModal();

        // Reset wizard
        currentWizardStep = 1;
        selectedCategory = '';
        selectedCategoryName = '';
    }, 2000);
}

// Track & Manage Requests Functions
function showTrackTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + '-tab').classList.add('active');
}

function trackRequest() {
    const requestId = document.getElementById('requestId').value;
    const phoneNumber = document.getElementById('phoneNumber').value;

    if (!requestId) {
        showNotification('Please enter a request ID', 'error');
        return;
    }

    // Simulate API call
    showNotification('Searching for request...', 'info');

    setTimeout(() => {
        // Populate mock data
        document.getElementById('resultId').textContent = requestId;
        document.getElementById('resultCategory').textContent = 'Pothole/Road Damage';
        document.getElementById('resultLocation').textContent = 'Main Street & Oak Avenue';
        document.getElementById('resultDate').textContent = 'March 10, 2024 - 2:30 PM';
        document.getElementById('resultUpdate').textContent = 'March 11, 2024 - 9:00 AM';
        document.getElementById('resultStatus').textContent = 'In Progress';
        document.getElementById('resultStatus').className = 'request-status in-progress';

        document.getElementById('requestResult').style.display = 'block';
        showNotification(`Request ${requestId} found`, 'success');
        speak(`Request ${requestId} found. Status is in progress.`);
    }, 1500);
}

function addComment(requestId = null) {
    showModal('Add Comment', `
        <div class="comment-form">
            <div class="form-group">
                <label>Add a comment or update</label>
                <textarea id="commentText" placeholder="Provide additional information, ask questions, or share updates..." rows="4"></textarea>
            </div>
            <div class="form-group">
                <label>Attach Files (Optional)</label>
                <input type="file" id="commentFiles" multiple accept="image/*,.pdf,.doc,.docx">
            </div>
            <div class="form-actions">
                <button class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn-primary" onclick="submitComment('${requestId || 'current'}')">
                    <i class="fas fa-paper-plane"></i>
                    Submit Comment
                </button>
            </div>
        </div>
    `);
}

function submitComment(requestId) {
    const comment = document.getElementById('commentText').value;
    if (!comment.trim()) {
        showNotification('Please enter a comment', 'error');
        return;
    }

    showNotification('Comment submitted successfully', 'success');
    speak('Comment submitted successfully');
    closeModal();
}

function uploadAdditional() {
    showModal('Upload Additional Files', `
        <div class="upload-form">
            <div class="form-group">
                <label>Select files to upload</label>
                <div class="file-upload-area">
                    <input type="file" id="additionalFiles" multiple accept="image/*,.pdf,.doc,.docx" style="display: none;">
                    <button class="upload-btn" onclick="document.getElementById('additionalFiles').click()">
                        <i class="fas fa-cloud-upload-alt"></i>
                        Choose Files
                    </button>
                    <p>Supported formats: Images, PDF, Word documents</p>
                </div>
            </div>
            <div class="form-group">
                <label>Description (Optional)</label>
                <textarea id="uploadDescription" placeholder="Describe what these files show..." rows="3"></textarea>
            </div>
            <div class="form-actions">
                <button class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn-primary" onclick="submitUpload()">
                    <i class="fas fa-upload"></i>
                    Upload Files
                </button>
            </div>
        </div>
    `);
}

function submitUpload() {
    showNotification('Files uploaded successfully', 'success');
    speak('Files uploaded successfully');
    closeModal();
}

function escalateRequest() {
    showModal('Escalate Request', `
        <div class="escalate-form">
            <div class="warning-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Escalating a request will bring it to the attention of a supervisor. Please provide a reason for escalation.</p>
            </div>
            <div class="form-group">
                <label>Reason for Escalation</label>
                <select id="escalationReason">
                    <option value="">Select a reason</option>
                    <option value="no-response">No response for extended period</option>
                    <option value="unsatisfactory">Unsatisfactory resolution</option>
                    <option value="urgent">Urgent safety concern</option>
                    <option value="other">Other</option>
                </select>
            </div>
            <div class="form-group">
                <label>Additional Details</label>
                <textarea id="escalationDetails" placeholder="Provide additional context for the escalation..." rows="4"></textarea>
            </div>
            <div class="form-actions">
                <button class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn-primary" onclick="submitEscalation()">
                    <i class="fas fa-exclamation-triangle"></i>
                    Escalate Request
                </button>
            </div>
        </div>
    `);
}

function submitEscalation() {
    const reason = document.getElementById('escalationReason').value;
    if (!reason) {
        showNotification('Please select a reason for escalation', 'error');
        return;
    }

    showNotification('Request escalated to supervisor', 'success');
    speak('Request escalated to supervisor');
    closeModal();
}

function rateService(requestId = null) {
    showModal('Rate Service', `
        <div class="rating-form">
            <div class="rating-header">
                <h3>How satisfied are you with the service?</h3>
                <p>Your feedback helps us improve our services</p>
            </div>
            <div class="star-rating">
                <span class="star" data-rating="1">★</span>
                <span class="star" data-rating="2">★</span>
                <span class="star" data-rating="3">★</span>
                <span class="star" data-rating="4">★</span>
                <span class="star" data-rating="5">★</span>
            </div>
            <div class="rating-labels">
                <span>Poor</span>
                <span>Excellent</span>
            </div>
            <div class="form-group">
                <label>Comments (Optional)</label>
                <textarea id="ratingComments" placeholder="Tell us about your experience..." rows="4"></textarea>
            </div>
            <div class="form-actions">
                <button class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn-primary" onclick="submitRating('${requestId || 'current'}')">
                    <i class="fas fa-star"></i>
                    Submit Rating
                </button>
            </div>
        </div>
    `);

    // Add star rating functionality
    setTimeout(() => {
        const stars = document.querySelectorAll('.star');
        stars.forEach(star => {
            star.addEventListener('click', function() {
                const rating = this.dataset.rating;
                stars.forEach((s, index) => {
                    if (index < rating) {
                        s.classList.add('selected');
                    } else {
                        s.classList.remove('selected');
                    }
                });
            });
        });
    }, 100);
}

function submitRating(requestId) {
    const selectedStars = document.querySelectorAll('.star.selected').length;
    if (selectedStars === 0) {
        showNotification('Please select a rating', 'error');
        return;
    }

    showNotification(`Thank you for your ${selectedStars}-star rating!`, 'success');
    speak(`Thank you for your ${selectedStars} star rating`);
    closeModal();
}

function viewRequestDetails(requestId) {
    showNotification(`Viewing details for request ${requestId}`, 'info');
    // This would open a detailed view of the request
}

function reopenRequest(requestId) {
    showNotification(`Request ${requestId} has been reopened`, 'success');
    speak(`Request ${requestId} has been reopened`);
}

function payBill(type, amount) {
    showNotification(`Processing payment of $${amount} for ${type} bill`, 'success');
    speak(`Processing payment of ${amount} dollars for ${type} bill`);
}

function requestCertificate() {
    const type = document.getElementById('certificateType').value;
    const name = document.getElementById('fullName').value;
    if (name) {
        showNotification(`Certificate request submitted for ${name}`, 'success');
        speak(`Certificate request submitted`);
    } else {
        showNotification('Please fill in all required fields', 'error');
    }
}

function bookAppointment() {
    const department = document.getElementById('department').value;
    const date = document.getElementById('appointmentDate').value;
    const time = document.getElementById('appointmentTime').value;
    
    if (date && time) {
        showNotification(`Appointment booked with ${department} on ${date} at ${time}`, 'success');
        speak(`Appointment booked successfully`);
    } else {
        showNotification('Please select date and time', 'error');
    }
}
0