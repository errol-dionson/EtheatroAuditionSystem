# 🚀 ETHEATRO AJAX & DOM Enhancement Guide

## Overview

This guide explains the AJAX and DOM manipulation features added to ETHEATRO to improve user experience with real-time updates, eliminating page reloads for common operations.

---

## Quick Start

### 1. **Include AJAX Utilities**

Add this to the `<head>` section of any page that needs AJAX:

```html
<script src="/Etheatro/assets/js/ajax-utils.js"></script>
```

### 2. **Make Your First AJAX Call**

```javascript
// Simple AJAX call
makeAjaxCall('check_session')
    .then(response => {
        console.log('User logged in:', response.data);
    })
    .catch(error => {
        console.error('Error:', error);
    });
```

---

## Core Functions

### AJAX Calls

#### **makeAjaxCall(action, data, method)**
Central function for all AJAX requests.

```javascript
// GET request
await makeAjaxCall('get_notification_count', {}, 'GET');

// POST request
await makeAjaxCall('approve_student', { student_id: 123 }, 'POST');
```

**Parameters:**
- `action` (string) - API action to perform
- `data` (object) - Data to send
- `method` (string) - HTTP method: 'GET' or 'POST'

**Returns:** Promise with JSON response

---

### Notifications (Toasts)

#### **showToast(title, message, type)**
Display a Bootstrap toast notification.

```javascript
showToast('Success', 'Operation completed', 'success');
showSuccess('Saved', 'Changes saved successfully');
showError('Failed', 'Something went wrong');
showWarning('Caution', 'Are you sure?');
showInfo('Notice', 'New update available');
```

**Types:** `success`, `danger`, `warning`, `info`

---

### Confirmation Dialogs

#### **showConfirm(title, message)**
Show a confirmation dialog and wait for user response.

```javascript
const confirmed = await showConfirm('Delete?', 'Are you sure you want to delete?');
if (confirmed) {
    // User clicked Confirm
} else {
    // User clicked Cancel
}
```

**Returns:** Promise<boolean>

---

### Loading States

#### **setButtonLoading(button)** / **resetButton(button)**
Control button loading state during AJAX operations.

```javascript
const btn = document.querySelector('#submit-btn');
setButtonLoading(btn);  // Shows spinner, disables button

setTimeout(() => resetButton(btn), 2000);  // Restore button
```

#### **showLoadingOverlay(show)**
Show/hide a full-screen loading overlay.

```javascript
showLoadingOverlay(true);   // Show overlay
await makeAjaxCall(...);
showLoadingOverlay(false);  // Hide overlay
```

---

### DOM Manipulation

#### **updateTableRow(id, data)**
Update table row without reload.

```javascript
updateTableRow(123, { 
    status: 'Approved',
    date: '2024-12-01'
});
```

#### **removeTableRow(id)**
Remove table row with fade animation.

```javascript
removeTableRow(123);
```

#### **prependTableRow(rowElement)**
Add row to top of table with fade-in.

```javascript
const newRow = document.createElement('tr');
// ... populate row ...
prependTableRow(newRow);
```

#### **highlightElement(element)**
Highlight element for user attention.

```javascript
const elem = document.querySelector('.important');
highlightElement(elem);  // Yellow highlight that fades
```

---

### Debounce & Throttle

#### **debounce(func, wait)**
Execute function only after waiting (useful for search).

```javascript
const searchDebounced = debounce(function(query) {
    console.log('Searching for:', query);
}, 300);  // Wait 300ms after user stops typing

input.addEventListener('input', (e) => {
    searchDebounced(e.target.value);
});
```

#### **throttle(func, limit)**
Limit function execution rate.

```javascript
const scrollHandler = throttle(() => {
    console.log('User scrolled');
}, 500);  // Max once per 500ms

window.addEventListener('scroll', scrollHandler);
```

---

### Validation

#### **isValidEmail(email)**
Check email format.

```javascript
if (isValidEmail('user@example.com')) {
    // Valid email
}
```

#### **checkPasswordStrength(password)**
Analyze password strength.

```javascript
const strength = checkPasswordStrength('MyP@ss123');
console.log(strength);
// {
//   score: 5,
//   level: 'Strong',
//   feedback: []
// }
```

---

## API Routes

All routes are accessed via `/api.php?action=...`

### Session Routes

#### **check_session**
Check if user is logged in.

```javascript
const response = await makeAjaxCall('check_session', {}, 'GET');
// Response: { status: 'success', data: { user_id, user_name, user_role } }
```

### Notification Routes

#### **get_notification_count**
Get unread notification count.

```javascript
const response = await makeAjaxCall('get_notification_count', {}, 'GET');
console.log(response.data.count);  // Number of unread
```

#### **mark_notification_read**
Mark single notification as read.

```javascript
await makeAjaxCall('mark_notification_read', { notif_id: 5 });
showSuccess('Marked', 'Notification marked as read');
```

#### **mark_all_notifications_read**
Mark all notifications as read.

```javascript
await makeAjaxCall('mark_all_notifications_read');
```

#### **get_latest_notifications**
Get latest notifications.

```javascript
const response = await makeAjaxCall('get_latest_notifications', 
    { limit: 10 }, 'GET');
console.log(response.data.notifications);
```

### Admin Routes

#### **approve_student**
Approve student registration for audition.

```javascript
await makeAjaxCall('approve_student', { student_id: 123 });
updateTableRow(123, { status: 'Ready to Audition' });
showSuccess('Approved', 'Student approved for audition');
```

#### **reject_student**
Reject student registration.

```javascript
if (await showConfirm('Reject?', 'Reject this application?')) {
    await makeAjaxCall('reject_student', { student_id: 123 });
    removeTableRow(123);
    showSuccess('Rejected', 'Student rejected');
}
```

#### **schedule_audition**
Schedule audition for student.

```javascript
await makeAjaxCall('schedule_audition', {
    student_id: 123,
    audition_date: '2024-12-15 10:00:00'
});
updateTableRow(123, { audition_date: '2024-12-15 10:00:00' });
showSuccess('Scheduled', 'Audition scheduled');
```

#### **approve_audition**
Approve student after audition.

```javascript
await makeAjaxCall('approve_audition', {
    student_id: 123,
    feedback: 'Great performance!'
});
showSuccess('Approved', 'Student approved for production');
```

#### **reject_audition**
Reject student after audition.

```javascript
await makeAjaxCall('reject_audition', {
    student_id: 123,
    feedback: 'Thank you for trying'
});
showSuccess('Rejected', 'Student rejected');
```

#### **post_announcement**
Post announcement to all students.

```javascript
await makeAjaxCall('post_announcement', {
    message: 'Auditions scheduled for December!'
});
showSuccess('Posted', 'Announcement sent to all students');
```

#### **delete_announcement**
Delete announcement.

```javascript
await makeAjaxCall('delete_announcement', { announcement_id: 5 });
removeTableRow(5);
showSuccess('Deleted', 'Announcement deleted');
```

### Validation Routes

#### **check_email_exists**
Check if email is already registered.

```javascript
const response = await makeAjaxCall('check_email_exists', 
    { email: 'user@example.com' }, 'GET');
if (response.data.exists) {
    showWarning('Email exists', 'This email is already registered');
}
```

#### **check_school_id_exists**
Check if school ID is already registered.

```javascript
const response = await makeAjaxCall('check_school_id_exists', 
    { school_id: '12345' }, 'GET');
if (response.data.exists) {
    showWarning('ID exists', 'This school ID is already registered');
}
```

---

## Practical Examples

### Example 1: Real-time Notification Badge Update

```javascript
// Update badge every 30 seconds
setInterval(async () => {
    const response = await makeAjaxCall('get_notification_count', {}, 'GET');
    const badge = document.querySelector('.notification-badge span');
    if (badge) {
        badge.textContent = response.data.count;
        if (response.data.count === 0) {
            badge.style.display = 'none';
        } else {
            badge.style.display = 'inline';
        }
    }
}, 30000);
```

### Example 2: Approve Student with Confirmation

```javascript
document.addEventListener('click', async (e) => {
    if (e.target.classList.contains('btn-approve')) {
        const studentId = e.target.dataset.studentId;
        
        if (await showConfirm('Approve?', 'Approve this student?')) {
            setButtonLoading(e.target);
            try {
                await makeAjaxCall('approve_student', { student_id: studentId });
                updateTableRow(studentId, { status: 'Ready to Audition' });
                showSuccess('Success', 'Student approved!');
            } catch (err) {
                showError('Error', 'Failed to approve student');
            } finally {
                resetButton(e.target);
            }
        }
    }
});
```

### Example 3: Search with Debounce

```javascript
const searchInput = document.querySelector('#search-input');
const searchDebounced = debounce(async (query) => {
    showLoadingOverlay(true);
    try {
        const response = await makeAjaxCall('search_students', 
            { query: query }, 'GET');
        // Update table with results
        updateSearchResults(response.data.students);
    } finally {
        showLoadingOverlay(false);
    }
}, 300);

searchInput.addEventListener('input', (e) => {
    searchDebounced(e.target.value);
});
```

### Example 4: Post Announcement

```javascript
document.querySelector('#announcement-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const form = e.target;
    const message = form.querySelector('textarea[name="message"]').value;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    setButtonLoading(submitBtn);
    
    try {
        await makeAjaxCall('post_announcement', { message: message });
        form.reset();
        showSuccess('Posted', 'Announcement sent to all students!');
        
        // Refresh announcements list
        location.reload();  // Or use AJAX to reload just the list
    } catch (err) {
        showError('Error', 'Failed to post announcement');
    } finally {
        resetButton(submitBtn);
    }
});
```

---

## Response Format

All API responses follow this format:

```json
{
    "status": "success|error",
    "message": "Human-readable message",
    "data": {
        "key": "value"
    }
}
```

**Example Success Response:**
```json
{
    "status": "success",
    "message": "Student approved for audition",
    "data": null
}
```

**Example Error Response:**
```json
{
    "status": "error",
    "message": "Missing student ID",
    "data": null
}
```

---

## Error Handling

Always handle errors in AJAX calls:

```javascript
try {
    const response = await makeAjaxCall('approve_student', { student_id: 123 });
    console.log('Success:', response.message);
} catch (error) {
    console.error('Error occurred:', error.message);
    // Error toast is shown automatically by makeAjaxCall
}
```

---

## Browser Compatibility

- ✅ Chrome 42+
- ✅ Firefox 39+
- ✅ Safari 10.1+
- ✅ Edge 15+
- ⚠️ IE 11 (needs polyfills for Fetch and Promise)

---

## Performance Tips

1. **Use Debounce for Search** - Prevent excessive server calls
2. **Use Throttle for Scroll** - Limit scroll event handler calls
3. **Combine Multiple Updates** - Make one AJAX call instead of several
4. **Cache Data Locally** - Use sessionStorage for frequently accessed data
5. **Show Loading States** - Disable buttons during requests to prevent duplicates

---

## Security Considerations

✅ **Input Sanitization** - All user inputs are sanitized server-side  
✅ **SQL Injection Prevention** - Using `real_escape_string()`  
✅ **XSS Prevention** - Using `escapeHtml()` for all output  
⚠️ **CSRF Protection** - Currently using session-based auth, consider adding CSRF tokens for production  
✅ **Session Validation** - All protected routes check user authentication

---

## Troubleshooting

### AJAX call returns 404
- Check the `action` parameter matches an API route
- Verify `/Etheatro/api.php` exists
- Check browser console for errors

### Toast not showing
- Verify `ajax-utils.js` is loaded
- Ensure Bootstrap 5 is included
- Check browser console for errors

### Updates not showing on page
- Use `updateTableRow()` after successful AJAX call
- Make sure table rows have `data-id` attribute
- Verify element selectors match your HTML

### Buttons staying in loading state
- Call `resetButton()` in catch/finally block
- Use try-catch-finally pattern

---

## Future Enhancements

🎯 WebSocket support for real-time updates  
🎯 Offline mode with service workers  
🎯 Request queuing for unreliable connections  
🎯 Advanced caching strategies  
🎯 Optimistic UI updates  

---

## Support

For issues or questions:
- Check the examples in this guide
- Review browser console for errors
- Verify API endpoint accessibility
- Check server logs for backend errors

---

**Happy coding! 🎭**
