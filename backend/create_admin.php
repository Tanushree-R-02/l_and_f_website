<?php

// Allow requests from the deployed React website
header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");
header("Vary: Origin");

// Handle browser preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Only allow POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);

    exit;
}

// Function to send JSON response
function sendResponse($success, $message, $extra = [])
{
    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra));

    exit;
}

// Connect to database
require_once __DIR__ . "/db.php";

// Check database connection
if (!isset($conn) || $conn === false) {
    http_response_code(500);

    sendResponse(
        false,
        "Database connection failed."
    );
}

// Read JSON data from React
$data = json_decode(
    file_get_contents("php://input"),
    true
);

// Check whether valid JSON was received
if (!is_array($data)) {
    http_response_code(400);

    sendResponse(
        false,
        "Invalid request data."
    );
}

// Get form values
$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

// Check empty fields
if (
    $name === "" ||
    $email === "" ||
    trim($password) === ""
) {
    http_response_code(400);

    sendResponse(
        false,
        "Please fill all fields."
    );
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);

    sendResponse(
        false,
        "Please enter a valid email address."
    );
}

// Check whether email already exists
$check = pg_query_params(
    $conn,
    "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
    [$email]
);

if ($check === false) {
    error_log("Create admin email check failed: " . pg_last_error($conn));

    http_response_code(500);

    sendResponse(
        false,
        "Unable to check email."
    );
}

// Reject duplicate email
if (pg_num_rows($check) > 0) {
    http_response_code(409);

    sendResponse(
        false,
        "This email already exists."
    );
}

// Insert new administrator
$result = pg_query_params(
    $conn,
    "INSERT INTO users
        (name, email, password, role, status)
     VALUES
        ($1, $2, $3, 'admin', 'Active')
     RETURNING id",
    [
        $name,
        $email,
        $password
    ]
);

// Check insert result
if ($result === false) {
    error_log("Create admin insert failed: " . pg_last_error($conn));

    http_response_code(500);

    sendResponse(
        false,
        "Unable to create admin account."
    );
}

// Get inserted administrator ID
$row = pg_fetch_assoc($result);

pg_close($conn);

// Send success response
sendResponse(
    true,
    "New admin created successfully.",
    [
        "id" => $row["id"]
    ]
);
