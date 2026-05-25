<?php
// db.php - Database Connection

$host = "localhost";
$username = "root";
$password = "";
$database = "etheatro_audition";

$conn = new mysqli($host, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Optional: Set charset
$conn->set_charset("utf8mb4");

// Helper functions
function sanitize($data) {
    global $conn;
    return $conn->real_escape_string(htmlspecialchars($data));
}

function escapeSql($data) {
    global $conn;
    return $conn->real_escape_string($data);
}

function hashPassword($password) {
    return password_hash($password, PASSWORD_BCRYPT);
}

function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

// Session management
function startSession() {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

function isLoggedIn() {
    startSession();
    return isset($_SESSION['user_id']) && isset($_SESSION['user_role']);
}

function requireLogin() {
    if (!isLoggedIn()) {
        header("Location: /Etheatro/auth/login.php");
        exit();
    }
}

function requireAdmin() {
    requireLogin();
    if ($_SESSION['user_role'] !== 'admin') {
        header("Location: /Etheatro/");
        exit();
    }
}

function getUserById($id) {
    global $conn;
    $result = $conn->query("SELECT * FROM auditionees WHERE id = " . intval($id));
    return $result->fetch_assoc();
}

function logout() {
    startSession();
    session_destroy();
    unset($_SESSION);
    setcookie(session_name(), '', 0, '/');
    header("Location: /Etheatro/");
    exit();
}

// Check if logout is requested
if (isset($_GET['logout']) || isset($_POST['logout'])) {
    logout();
}
?>
