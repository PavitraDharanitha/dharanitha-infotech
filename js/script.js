// js/script.js - COMPLETE FILE
// Dharanitha InfoTech - Contact Form Backend Integration

document.addEventListener('DOMContentLoaded', function() {
    // ==================== FORM VALIDATION & SUBMISSION ====================
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        // Form submission handler
        contactForm.addEventListener('submit', async function(event) {
            event.preventDefault(); // Prevent form submission
            
            // Get form elements
            const name = document.getElementById('name');
            const email = document.getElementById('email');
            const phone = document.getElementById('phone');
            const subject = document.getElementById('subject');
            const message = document.getElementById('message');
            
            // Reset previous validation
            resetValidation();
            
            // Get form data
            const formData = {
                FullName: name.value.trim(),
                Email: email.value.trim(),
                Phone: phone.value.trim() || '',
                Subject: subject.value || 'General Inquiry',
                Message: message.value.trim()
            };
            
            // Validate form
            let isValid = true;
            
            // Name validation
            if (!formData.FullName) {
                showError(name, 'Please enter your name.');
                isValid = false;
            }
            
            // Email validation
            if (!formData.Email) {
                showError(email, 'Please enter your email address.');
                isValid = false;
            } else if (!isValidEmail(formData.Email)) {
                showError(email, 'Please enter a valid email address.');
                isValid = false;
            }
            
            // Message validation
            if (!formData.Message) {
                showError(message, 'Please enter your message.');
                isValid = false;
            }
            
            // If form is not valid, stop here
            if (!isValid) return;
            
            // Show loading state
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Sending...';
            submitBtn.disabled = true;
            
            try {
                // ========== SEND TO C# BACKEND ==========
                const response = await fetch('http://localhost:5000/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    // Show success message
                    showCustomAlert('Success!', result.message, 'success');
                    
                    // Reset form
                    contactForm.reset();
                } else {
                    // Show error message
                    showCustomAlert('Error', result.message, 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                showCustomAlert('Connection Error', 'Cannot connect to server. Please check if backend is running.', 'error');
            } finally {
                // Restore button state
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
        
        // Real-time validation for required fields
        const requiredFields = ['name', 'email', 'message'];
        
        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('blur', function() {
                    if (!this.value.trim()) {
                        showError(this, `Please enter your ${fieldId === 'name' ? 'name' : fieldId}.`);
                    } else if (fieldId === 'email' && !isValidEmail(this.value)) {
                        showError(this, 'Please enter a valid email address.');
                    } else {
                        removeError(this);
                    }
                });
            }
        });
    }
    
    // ==================== HELPER FUNCTIONS ====================
    
    // Email validation helper
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    // Show error message
    function showError(input, message) {
        input.classList.add('is-invalid');
        
        // Create or update error message
        let errorElement = input.nextElementSibling;
        if (!errorElement || !errorElement.classList.contains('invalid-feedback')) {
            errorElement = document.createElement('div');
            errorElement.className = 'invalid-feedback';
            input.parentNode.insertBefore(errorElement, input.nextElementSibling);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    
    // Remove error message
    function removeError(input) {
        input.classList.remove('is-invalid');
        
        const errorElement = input.nextElementSibling;
        if (errorElement && errorElement.classList.contains('invalid-feedback')) {
            errorElement.style.display = 'none';
        }
    }
    
    // Reset all validation
    function resetValidation() {
        const invalidElements = document.querySelectorAll('.is-invalid');
        invalidElements.forEach(element => {
            element.classList.remove('is-invalid');
        });
        
        const errorMessages = document.querySelectorAll('.invalid-feedback');
        errorMessages.forEach(message => {
            message.style.display = 'none';
        });
    }
    
    // Show custom alert message
    function showCustomAlert(title, message, type) {
        // Remove existing alert
        const existingAlert = document.querySelector('.custom-alert');
        if (existingAlert) existingAlert.remove();
        
        // Create alert element
        const alertDiv = document.createElement('div');
        alertDiv.className = `custom-alert alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show`;
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            min-width: 300px;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        
        alertDiv.innerHTML = `
            <strong>${title}</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.classList.remove('show');
                setTimeout(() => {
                    if (alertDiv.parentNode) {
                        alertDiv.parentNode.removeChild(alertDiv);
                    }
                }, 300);
            }
        }, 5000);
    }
    
    // ==================== TEST BACKEND CONNECTION ====================
    function testBackendConnection() {
        fetch('http://localhost:5000/')
            .then(response => response.json())
            .then(data => {
                console.log('✅ Backend is running:', data.message);
            })
            .catch(error => {
                console.warn('⚠️ Backend connection failed:', error);
                console.log('Make sure C# backend is running on port 5000');
            });
    }
    
    // Test connection on page load
    testBackendConnection();
    
    // ==================== ACTIVE NAVIGATION HIGHLIGHTING ====================
    function highlightActiveNav() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    
    // Initialize navigation highlighting
    highlightActiveNav();
    
    // ==================== SMOOTH SCROLLING ====================
    function setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
    
    // Initialize smooth scrolling
    setupSmoothScroll();
    
    // ==================== MOBILE MENU TOGGLE ====================
    function setupMobileMenu() {
        const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        const sidebar = document.querySelector('.sidebar');
        
        if (mobileMenuToggle && sidebar) {
            mobileMenuToggle.addEventListener('click', function() {
                sidebar.classList.toggle('mobile-open');
            });
        }
    }
    
    // Initialize mobile menu (if needed)
    setupMobileMenu();
});

// ==================== ADDITIONAL CSS FOR LOADING SPINNER ====================
// Add this CSS to your style.css or create inline style
const addSpinnerStyles = `
    .spinner-border {
        vertical-align: middle;
        margin-right: 8px;
    }
    .custom-alert {
        animation: slideIn 0.3s ease-out;
    }
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;

// Inject spinner styles
if (!document.querySelector('#spinner-styles')) {
    const style = document.createElement('style');
    style.id = 'spinner-styles';
    style.textContent = addSpinnerStyles;
    document.head.appendChild(style);
}

// ==================== MANUAL TEST FUNCTION ====================
// You can run this in browser console to test backend
window.testContactAPI = function() {
    console.log('Testing backend connection...');
    
    // Test GET request
    fetch('http://localhost:5000/')
        .then(r => r.json())
        .then(data => console.log('GET / :', data))
        .catch(err => console.error('GET Error:', err));
    
    // Test POST request
    const testData = {
        FullName: 'Test User',
        Email: 'test@example.com',
        Phone: '123-456-7890',
        Subject: 'Test Subject',
        Message: 'This is a test message from console'
    };
    
    fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData)
    })
    .then(r => r.json())
    .then(data => console.log('POST /api/contact :', data))
    .catch(err => console.error('POST Error:', err));
};