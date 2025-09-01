// Authentication state management
let currentUser = null;

// Check if user is logged in
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        updateUIForLoggedInUser();
        return true;
    }
    return false;
}

// Update UI when user is logged in
function updateUIForLoggedInUser() {
    const userNameElements = document.querySelectorAll('#userName, #dashboardUserName');
    userNameElements.forEach(el => {
        if (el && currentUser) {
            el.textContent = currentUser.fullName || currentUser.email;
        }
    });
    
    // Show/hide login buttons
    const loginButtons = document.querySelectorAll('a[href="login-signup.html"]');
    const logoutButtons = document.querySelectorAll('#logoutBtn');
    
    if (currentUser) {
        loginButtons.forEach(btn => {
            btn.textContent = 'My Account';
            btn.href = 'home.html';
        });
        
        logoutButtons.forEach(btn => {
            btn.style.display = 'block';
        });
    }
}

// Login function
function loginUser(email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        return true;
    }
    return false;
}

// Register function
function registerUser(userData) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user already exists
    if (users.find(u => u.email === userData.email)) {
        return false;
    }
    
    users.push(userData);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto login after registration
    currentUser = userData;
    localStorage.setItem('currentUser', JSON.stringify(userData));
    
    return true;
}

// Logout function
function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Check if user can access appointment page
function checkAppointmentAccess() {
    if (!checkAuth()) {
        alert('Please login to book an appointment.');
        window.location.href = 'login-signup.html';
        return false;
    }
    return true;
}

// Save appointment
function saveAppointment(appointmentData) {
    if (!currentUser) return false;
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    appointmentData.id = Date.now().toString();
    appointmentData.userId = currentUser.email;
    
    appointments.push(appointmentData);
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    return true;
}

// Get user appointments
function getUserAppointments() {
    if (!currentUser) return [];
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    return appointments.filter(a => a.userId === currentUser.email);
}

// FAQ functionality
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('h3');
        
        question.addEventListener('click', () => {
            // Close all other FAQ items
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            item.classList.toggle('active');
        });
    });
}

// Contact form handling
function initContactForm() {
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for your message. We will get back to you soon!');
            this.reset();
        });
    }
}

// Update authentication button text based on login status
function updateAuthButton() {
    const authButton = document.getElementById('authButton');
    if (authButton && currentUser) {
        authButton.textContent = 'My Account';
        authButton.href = 'home.html';
    }
}

// DOM Content Loaded - Main initialization
document.addEventListener('DOMContentLoaded', function() {
    // Initialize auth state
    checkAuth();
    
    // Login form handling
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            if (loginUser(email, password)) {
                alert('Login successful!');
                window.location.href = 'home.html';
            } else {
                alert('Invalid email or password. Please try again.');
            }
        });
    }
    
    // Registration form handling
    const registerForm = document.getElementById('registrationForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const userData = {
                fullName: document.getElementById('fullName').value,
                email: document.getElementById('email').value,
                password: document.getElementById('password').value,
                phone: document.getElementById('phone').value,
                dob: document.getElementById('dob').value
            };
            
            if (registerUser(userData)) {
                alert('Registration successful! You are now logged in.');
                window.location.href = 'home.html';
            } else {
                alert('A user with this email already exists.');
            }
        });
    }
    
    // Tab functionality
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and content
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Show corresponding content
            const tabName = tab.getAttribute('data-tab');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
    
    // Logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
        });
    }
    
    // Appointment form handling
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        // Check if user is logged in
        if (!checkAppointmentAccess()) {
            window.location.href = 'login-signup.html';
        }
        
        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('date');
        if (dateInput) {
            dateInput.setAttribute('min', today);
        }
        
        appointmentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const doctor = document.getElementById('doctor').value;
            const date = document.getElementById('date').value;
            const time = document.getElementById('time').value;
            const reason = document.getElementById('reason').value;
            
            if (saveAppointment({ doctor, date, time, reason })) {
                alert('Appointment booked successfully!');
                window.location.href = 'home.html';
            } else {
                alert('There was an error booking your appointment. Please try again.');
            }
        });
    }
    
    // Load appointments on dashboard
    const appointmentsList = document.getElementById('appointmentsList');
    const appointmentCount = document.getElementById('appointmentCount');
    if (appointmentsList || appointmentCount) {
        const appointments = getUserAppointments();
        
        if (appointmentCount) {
            appointmentCount.textContent = appointments.length;
        }
        
        if (appointmentsList) {
            if (appointments.length === 0) {
                appointmentsList.innerHTML = '<p>No appointments scheduled yet.</p>';
            } else {
                let html = '';
                appointments.forEach(apt => {
                    // Extract doctor name from value (e.g., "dr-smith" -> "Smith")
                    const doctorName = apt.doctor.split('-')[1] || apt.doctor;
                    const formattedDoctorName = doctorName.charAt(0).toUpperCase() + doctorName.slice(1);
                    
                    html += `
                    <div class="appointment-item">
                        <h4>Appointment with Dr. ${formattedDoctorName}</h4>
                        <p>Date: ${apt.date} at ${apt.time}</p>
                        <p>Reason: ${apt.reason || 'Not specified'}</p>
                    </div>
                    `;
                });
                appointmentsList.innerHTML = html;
            }
        }
    }
    
    // Initialize page-specific functionality
    initFAQ();
    initContactForm();
    updateAuthButton();
});