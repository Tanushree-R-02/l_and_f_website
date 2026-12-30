
<?php

// Prevent output before headers
ob_start();

// CORS and response headers
header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Handle browser preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

// Read submitted form data
$postData = $_POST;

if (empty($postData)) {
    parse_str(file_get_contents("php://input"), $postData);
}

$email = trim($postData["email"] ?? "");
$password = $postData["password"] ?? "";
$login_type = $postData["login_type"] ?? "user";

// Check empty fields
if ($email === "" || $password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Please enter email and password."
    ]);
    exit;
}

// Connect to database
include "db.php";

// Admin login
if ($login_type === "admin") {

    $adminSql = "
        SELECT id, name, email, password, role,
               COALESCE(status, 'Active') AS status
        FROM users
        WHERE LOWER(email) = LOWER($1)
        AND LOWER(role) = 'admin'
    ";

    $adminResult = pg_query_params(
        $conn,
        $adminSql,
        [$email]
    );

    if ($adminResult === false) {
        echo json_encode([
            "success" => false,
            "message" => "Database query failed."
        ]);
        exit;
    }

    if (pg_num_rows($adminResult) === 0) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid admin email or password."
        ]);
        exit;
    }

    $admin = pg_fetch_assoc($adminResult);

    if ($admin["status"] === "Blocked") {
        echo json_encode([
            "success" => false,
            "message" => "Your admin account has been blocked."
        ]);
        exit;
    }

    if ($password !== $admin["password"]) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid admin email or password."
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
        "role" => "admin",
        "status" => $admin["status"]
    ]);

    exit;
}

// Normal user login
$sql = "
    SELECT id, name, email, password, role,
           COALESCE(status, 'Active') AS status
    FROM users
    WHERE LOWER(email) = LOWER($1)
";

$result = pg_query_params(
    $conn,
    $sql,
    [$email]
);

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
        "message" => "Invalid email or password."
    ]);
    exit;
}

$user = pg_fetch_assoc($result);

// Blocked user check
if ($user["status"] === "Blocked") {
    echo json_encode([
        "success" => false,
        "message" => "Your account has been blocked."
    ]);
    exit;
}

// Admin account check
if (strtolower($user["role"]) === "admin") {
    echo json_encode([
        "success" => false,
        "message" => "Please use Admin Login for this account."
    ]);
    exit;
}

// Password check
if ($password !== $user["password"]) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password."
    ]);
    exit;
}

// Successful user login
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
?>
