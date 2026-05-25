/**
 * ETHEATRO AJAX Utility Functions
 * Provides reusable functions for AJAX calls, DOM manipulation, and notifications
 */

// ==================== AJAX UTILITIES ====================

/**
 * Make an AJAX request
 * @param {string} action - API action to perform
 * @param {object} data - Data to send
 * @param {string} method - HTTP method (GET, POST)
 * @returns {Promise} - API response
 */
async function makeAjaxCall(action, data = {}, method = 'POST') {
    try {
        const url = new URL('/Etheatro/api.php', window.location.origin);
        url.searchParams.append('action', action);
        
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };
        
        if (method === 'POST') {
            options.body = JSON.stringify(data);
        } else {
            Object.keys(data).forEach(key => url.searchParams.append(key, data[key]));
        }
        
        const response = await fetch(url, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || 'Request failed');
        }
        
        return result;
    } catch (error) {
        console.error('AJAX Error:', error);
        showToast('Error', error.message || 'An error occurred', 'danger');
        throw error;
    }
}

/**
 * Debounce function for search/filter
 * @param {function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function
 * @param {function} func - Function to throttle
 * @param {number} limit - Time limit in ms
 */
function throttle(func, limit = 500) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ==================== TOAST NOTIFICATIONS ====================

/**
 * Show Bootstrap toast notification
 * @param {string} title - Toast title
 * @param {string} message - Toast message
 * @param {string} type - Type: success, danger, warning, info
 */
function showToast(title, message, type = 'info') {
    const toastId = 'toast-' + Date.now();
    const bgClass = {
        'success': 'bg-success',
        'danger': 'bg-danger',
        'warning': 'bg-warning',
        'info': 'bg-info'
    }[type] || 'bg-info';
    
    const toastHTML = `
        <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header ${bgClass} text-white">
                <strong class="me-auto">${escapeHtml(title)}</strong>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${escapeHtml(message)}
            </div>
        </div>
    `;
    
    // Create container if doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999;';
        document.body.appendChild(toastContainer);
    }
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    const toastEl = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
    
    // Remove after shown
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

/**
 * Show success toast
 */
function showSuccess(title, message) {
    showToast(title, message, 'success');
}

/**
 * Show error toast
 */
function showError(title, message) {
    showToast(title, message, 'danger');
}

/**
 * Show warning toast
 */
function showWarning(title, message) {
    showToast(title, message, 'warning');
}

/**
 * Show info toast
 */
function showInfo(title, message) {
    showToast(title, message, 'info');
}

// ==================== CONFIRMATION DIALOGS ====================

/**
 * Show confirmation modal
 * @param {string} title - Modal title
 * @param {string} message - Confirmation message
 * @returns {Promise<boolean>} - User's decision
 */
function showConfirm(title, message) {
    return new Promise((resolve) => {
        const confirmId = 'confirm-' + Date.now();
        
        const confirmHTML = `
            <div class="modal fade" id="${confirmId}" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${escapeHtml(title)}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            ${escapeHtml(message)}
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary confirm-yes">Confirm</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', confirmHTML);
        const modalEl = document.getElementById(confirmId);
        const modal = new bootstrap.Modal(modalEl);
        
        modalEl.querySelector('.confirm-yes').addEventListener('click', () => {
            modal.hide();
            resolve(true);
        });
        
        modalEl.addEventListener('hidden.bs.modal', () => {
            if (!modalEl.dataset.confirmed) resolve(false);
            modalEl.remove();
        });
        
        modal.show();
    });
}

// ==================== LOADING STATES ====================

/**
 * Show loading spinner on button
 * @param {HTMLElement} button - Button element
 */
function setButtonLoading(button) {
    button.disabled = true;
    button.dataset.originalText = button.innerHTML;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Loading...';
}

/**
 * Reset button to normal state
 * @param {HTMLElement} button - Button element
 */
function resetButton(button) {
    button.disabled = false;
    button.innerHTML = button.dataset.originalText || 'Submit';
}

/**
 * Show/hide loading overlay
 * @param {boolean} show - Show or hide
 */
function showLoadingOverlay(show = true) {
    let overlay = document.getElementById('loading-overlay');
    
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.innerHTML = '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9998;
        `;
        document.body.appendChild(overlay);
    }
    
    overlay.style.display = show ? 'flex' : 'none';
}

// ==================== DOM MANIPULATION ====================

/**
 * Update table row with new data
 * @param {number} id - Row ID
 * @param {object} data - Data to update
 */
function updateTableRow(id, data) {
    const row = document.querySelector(`tr[data-id="${id}"]`);
    if (!row) return;
    
    Object.keys(data).forEach(key => {
        const cell = row.querySelector(`[data-field="${key}"]`);
        if (cell) {
            cell.textContent = data[key];
            cell.style.transition = 'background-color 0.3s ease';
            cell.style.backgroundColor = '#fffacd';
            setTimeout(() => {
                cell.style.backgroundColor = 'transparent';
            }, 1000);
        }
    });
}

/**
 * Remove table row with animation
 * @param {number} id - Row ID
 */
function removeTableRow(id) {
    const row = document.querySelector(`tr[data-id="${id}"]`);
    if (!row) return;
    
    row.style.transition = 'opacity 0.3s ease';
    row.style.opacity = '0';
    setTimeout(() => row.remove(), 300);
}

/**
 * Add table row to top
 * @param {HTMLElement} rowElement - Row element to add
 */
function prependTableRow(rowElement) {
    const tbody = document.querySelector('tbody');
    if (!tbody) return;
    
    rowElement.style.opacity = '0';
    tbody.insertAdjacentElement('afterbegin', rowElement);
    
    setTimeout(() => {
        rowElement.style.transition = 'opacity 0.3s ease';
        rowElement.style.opacity = '1';
    }, 10);
}

/**
 * Highlight element
 * @param {HTMLElement} element - Element to highlight
 */
function highlightElement(element) {
    element.style.backgroundColor = '#fffacd';
    setTimeout(() => {
        element.style.transition = 'background-color 0.3s ease';
        element.style.backgroundColor = 'transparent';
    }, 500);
}

/**
 * Disable form elements
 * @param {HTMLFormElement} form - Form element
 * @param {boolean} disable - Enable or disable
 */
function disableForm(form, disable = true) {
    const elements = form.querySelectorAll('input, textarea, select, button');
    elements.forEach(el => el.disabled = disable);
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Format date to readable format
 * @param {string} dateString - Date string from server
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Get time ago format (e.g., "5 minutes ago")
 * @param {string} dateString - Date string from server
 */
function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 */
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Check password strength
 * @param {string} password - Password to check
 * @returns {object} - Strength info
 */
function checkPasswordStrength(password) {
    let strength = 0;
    let feedback = [];
    
    if (password.length >= 8) strength++;
    else feedback.push('At least 8 characters');
    
    if (/[a-z]/.test(password)) strength++;
    else feedback.push('Add lowercase letters');
    
    if (/[A-Z]/.test(password)) strength++;
    else feedback.push('Add uppercase letters');
    
    if (/[0-9]/.test(password)) strength++;
    else feedback.push('Add numbers');
    
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    else feedback.push('Add special characters');
    
    const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    
    return {
        score: strength,
        level: levels[strength] || 'Invalid',
        feedback: feedback
    };
}

// ==================== DOCUMENT READY ====================

/**
 * Initialize tooltips and popovers
 */
function initializeBootstrapComponents() {
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));
    
    // Initialize popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    popoverTriggerList.map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl));
}

// Initialize on document ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeBootstrapComponents);
} else {
    initializeBootstrapComponents();
}

console.log('ETHEATRO AJAX Utilities loaded successfully');
