<?php

ob_start();

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    http_response_code(200);
    exit;
}

// Read login details
$email = $_POST["email"] ?? "";
$password = $_POST["password"] ?? "";
$login_type = $_POST["login_type"] ?? "";

// Handle URL-encoded request if POST values are empty
if (empty($email) || empty($password)) {
    $rawData = file_get_contents("php://input");
    parse_str($rawData, $data);

    $email = $data["email"] ?? $email;
    $password = $data["password"] ?? $password;
    $login_type = $data["login_type"] ?? $login_type;
}

$email = trim($email);
$login_type = trim($login_type);

// TEMPORARY DEBUGGING
error_log("LOGIN DEBUG: email=[" . $email . "]");
error_log("LOGIN DEBUG: login_type=[" . $login_type . "]");
error_log("LOGIN DEBUG: password_length=" . strlen($password));

include "db.php";

// ------------------------------------
// ADMIN LOGIN
// ------------------------------------

if ($login_type === "admin") {

    error_log("ADMIN BRANCH REACHED");

    // Default admin login
    if (
        strtolower($email) === "admin2@stellamaris.com" &&
        $password === "this"
    ) {

        error_log("DEFAULT ADMIN MATCHED");

        echo json_encode([
            "success" => true,
            "message" => "Admin login successful",
            "type" => "admin",
            "id" => "default_admin",
            "name" => "Administrator",
            "email" => "admin2@stellamaris.com",
            "role" => "admin",
            "status" => "Active"
        ]);

        exit;
    }

    error_log("DEFAULT ADMIN NOT MATCHED");

    // Database admin login
    $sql = "
        SELECT id, name, email, password, role,
               COALESCE(status, 'Active') AS status
        FROM users
        WHERE LOWER(email) = LOWER($1)
        AND LOWER(role) = 'admin'
    ";

    $result = pg_query_params($conn, $sql, [$email]);

    if ($result === false) {
        error_log("ADMIN DEBUG: Database query failed.");

        echo json_encode([
            "success" => false,
            "message" => "Database query failed."
        ]);
        exit;
    }

    if (pg_num_rows($result) === 0) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid admin email or password"
        ]);
        exit;
    }

    $admin = pg_fetch_assoc($result);

    if (strtolower($admin["status"]) === "blocked") {
        echo json_encode([
            "success" => false,
            "message" => "Your account has been blocked"
        ]);
        exit;
    }

    if ($password !== $admin["password"]) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid admin email or password"
        ]);
        exit;
    }

    echo json_encode([
        "success" => true,
        "message" => "Admin login successful",
        "type" => "admin",
        "id" => $admin["id"],
        "name" => $admin["name"],
        "email" => $admin["email"],
        "role" => $admin["role"],
        "status" => $admin["status"]
    ]);

    exit;
}

// ------------------------------------
// STUDENT LOGIN
// ------------------------------------

$sql = "
    SELECT id, name, email, password, role,
           COALESCE(status, 'Active') AS status
    FROM users
    WHERE LOWER(email) = LOWER($1)
";

$result = pg_query_params($conn, $sql, [$email]);

if ($result === false) {
    echo json_encode([
        "success" => false,
        "message" => "Database query failed."
    ]);
    exit;
}

if (pg_num_rows($result) === 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password"
    ]);
    exit;
}

$user = pg_fetch_assoc($result);

// Blocked account check
if (strtolower($user["status"]) === "blocked") {
    echo json_encode([
        "success" => false,
        "message" => "Your account has been blocked"
    ]);
    exit;
}

// Admin account check
if (strtolower($user["role"]) === "admin") {
    echo json_encode([
        "success" => false,
        "message" => "Please use Admin Login"
    ]);
    exit;
}

// Password check
if ($password !== $user["password"]) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password"
    ]);
    exit;
}

// Successful student login
echo json_encode([
    "success" => true,
    "message" => "Login successful",
    "type" => "user",
    "id" => $user["id"],
    "name" => $user["name"],
    "email" => $user["email"],
    "role" => $user["role"],
    "status" => $user["status"]
]);

exit;
