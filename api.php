<?php
require_once './config/db.php';

// Set JSON response header
header('Content-Type: application/json');

// Helper function for JSON responses
function sendResponse($status, $message = '', $data = null) {
    echo json_encode([
        'status' => $status,
        'message' => $message,
        'data' => $data
    ]);
    exit();
}

// Handle logout request
if (isset($_GET['logout']) || isset($_POST['logout'])) {
    logout();
    exit();
}

// AJAX API Routes
if (isset($_GET['action'])) {
    $action = $_GET['action'];
    startSession();
    
    switch($action) {
        // ==================== SESSION ROUTES ====================
        case 'logout':
            logout();
            break;
        
        case 'check_session':
            if (isLoggedIn()) {
                sendResponse('success', 'Session active', [
                    'user_id' => $_SESSION['user_id'],
                    'user_name' => $_SESSION['user_name'],
                    'user_role' => $_SESSION['user_role']
                ]);
            } else {
                sendResponse('error', 'Not logged in');
            }
            break;
        
        // ==================== NOTIFICATION ROUTES ====================
        case 'get_notification_count':
            requireLogin();
            $user_id = $_SESSION['user_id'];
            $result = $conn->query("SELECT COUNT(*) as count FROM notifications WHERE auditionee_id = $user_id AND is_read = 0");
            $count = $result ? $result->fetch_assoc()['count'] : 0;
            sendResponse('success', '', ['count' => $count]);
            break;
        
        case 'mark_notification_read':
            requireLogin();
            if (!isset($_POST['notif_id'])) sendResponse('error', 'Missing notification ID');
            
            $user_id = $_SESSION['user_id'];
            $notif_id = intval($_POST['notif_id']);
            
            $conn->query("UPDATE notifications SET is_read = 1 WHERE id = $notif_id AND auditionee_id = $user_id");
            sendResponse('success', 'Notification marked as read');
            break;
        
        case 'mark_all_notifications_read':
            requireLogin();
            $user_id = $_SESSION['user_id'];
            $conn->query("UPDATE notifications SET is_read = 1 WHERE auditionee_id = $user_id AND is_read = 0");
            sendResponse('success', 'All notifications marked as read');
            break;
        
        case 'get_latest_notifications':
            requireLogin();
            $user_id = $_SESSION['user_id'];
            $limit = intval($_GET['limit'] ?? 5);
            
            $result = $conn->query("SELECT * FROM notifications WHERE auditionee_id = $user_id ORDER BY created_at DESC LIMIT $limit");
            $notifications = [];
            while ($row = $result->fetch_assoc()) {
                $notifications[] = $row;
            }
            sendResponse('success', '', ['notifications' => $notifications]);
            break;
        
        // ==================== ADMIN ROUTES ====================
        case 'approve_student':
            requireAdmin();
            if (!isset($_POST['student_id'])) sendResponse('error', 'Missing student ID');
            
            $student_id = intval($_POST['student_id']);
            $conn->query("UPDATE auditionees SET status = 'Ready to Audition' WHERE id = $student_id AND role = 'student'");
            
            $message = "Your application has been approved. You are now ready to audition!";
            $message_escaped = $conn->real_escape_string($message);
            $conn->query("INSERT INTO notifications (auditionee_id, message, type) VALUES ($student_id, '$message_escaped', 'status_update')");
            
            sendResponse('success', 'Student approved for audition');
            break;
        
        case 'reject_student':
            requireAdmin();
            if (!isset($_POST['student_id'])) sendResponse('error', 'Missing student ID');
            
            $student_id = intval($_POST['student_id']);
            $conn->query("UPDATE auditionees SET status = 'Rejected' WHERE id = $student_id AND role = 'student'");
            
            $message = "Your application was not successful this round. Thank you for your interest.";
            $message_escaped = $conn->real_escape_string($message);
            $conn->query("INSERT INTO notifications (auditionee_id, message, type) VALUES ($student_id, '$message_escaped', 'status_update')");
            
            sendResponse('success', 'Student rejected');
            break;
        
        case 'schedule_audition':
            requireAdmin();
            if (!isset($_POST['student_id']) || !isset($_POST['audition_date'])) {
                sendResponse('error', 'Missing required fields');
            }
            
            $student_id = intval($_POST['student_id']);
            $audition_date = $_POST['audition_date'];
            $audition_date_escaped = $conn->real_escape_string($audition_date);
            
            $conn->query("UPDATE auditionees SET audition_date = '$audition_date_escaped', status = 'Ready to Audition' WHERE id = $student_id AND role = 'student'");
            
            $message = "Your audition has been scheduled for " . date('M d, Y H:i', strtotime($audition_date));
            $message_escaped = $conn->real_escape_string($message);
            $conn->query("INSERT INTO notifications (auditionee_id, message, type) VALUES ($student_id, '$message_escaped', 'schedule')");
            
            sendResponse('success', 'Audition scheduled successfully');
            break;
        
        case 'approve_audition':
            requireAdmin();
            if (!isset($_POST['student_id'])) sendResponse('error', 'Missing student ID');
            
            $student_id = intval($_POST['student_id']);
            $feedback = sanitize($_POST['feedback'] ?? '');
            $feedback_escaped = $conn->real_escape_string($feedback);
            
            $conn->query("UPDATE auditionees SET status = 'Approved', feedback = '$feedback_escaped' WHERE id = $student_id AND role = 'student'");
            
            $message = "Congratulations! You have been approved for the production.";
            $message_escaped = $conn->real_escape_string($message);
            $conn->query("INSERT INTO notifications (auditionee_id, message, type) VALUES ($student_id, '$message_escaped', 'status_update')");
            
            sendResponse('success', 'Student approved');
            break;
        
        case 'reject_audition':
            requireAdmin();
            if (!isset($_POST['student_id'])) sendResponse('error', 'Missing student ID');
            
            $student_id = intval($_POST['student_id']);
            $feedback = sanitize($_POST['feedback'] ?? '');
            $feedback_escaped = $conn->real_escape_string($feedback);
            
            $conn->query("UPDATE auditionees SET status = 'Rejected', feedback = '$feedback_escaped' WHERE id = $student_id AND role = 'student'");
            
            $message = "Thank you for auditioning. We will consider you for future productions.";
            $message_escaped = $conn->real_escape_string($message);
            $conn->query("INSERT INTO notifications (auditionee_id, message, type) VALUES ($student_id, '$message_escaped', 'status_update')");
            
            sendResponse('success', 'Student rejected');
            break;
        
        case 'post_announcement':
            requireAdmin();
            if (!isset($_POST['message'])) sendResponse('error', 'Message is required');
            
            $admin_id = $_SESSION['user_id'];
            $message = sanitize($_POST['message']);
            $message_escaped = $conn->real_escape_string($message);
            
            if ($conn->query("INSERT INTO announcements (message, created_by) VALUES ('$message_escaped', $admin_id)")) {
                // Create notifications for all students
                $students_query = $conn->query("SELECT id FROM auditionees WHERE role = 'student'");
                while ($student = $students_query->fetch_assoc()) {
                    $conn->query("INSERT INTO notifications (auditionee_id, message, type) VALUES ({$student['id']}, '$message_escaped', 'announcement')");
                }
                sendResponse('success', 'Announcement posted successfully');
            } else {
                sendResponse('error', 'Failed to post announcement');
            }
            break;
        
        case 'delete_announcement':
            requireAdmin();
            if (!isset($_POST['announcement_id'])) sendResponse('error', 'Missing announcement ID');
            
            $admin_id = $_SESSION['user_id'];
            $ann_id = intval($_POST['announcement_id']);
            
            $conn->query("DELETE FROM announcements WHERE id = $ann_id AND created_by = $admin_id");
            sendResponse('success', 'Announcement deleted');
            break;
        
        // ==================== VALIDATION ROUTES ====================
        case 'check_email_exists':
            $email = sanitize($_GET['email'] ?? '');
            $result = $conn->query("SELECT id FROM auditionees WHERE email = '$email'");
            $exists = $result && $result->num_rows > 0;
            sendResponse('success', '', ['exists' => $exists]);
            break;
        
        case 'check_school_id_exists':
            $school_id = sanitize($_GET['school_id'] ?? '');
            $result = $conn->query("SELECT id FROM auditionees WHERE school_id = '$school_id'");
            $exists = $result && $result->num_rows > 0;
            sendResponse('success', '', ['exists' => $exists]);
            break;
        
        default:
            sendResponse('error', 'Unknown action: ' . $action);
            break;
    }
    exit();
}

// Default redirect
header("Location: /Etheatro/");
exit();
?>
