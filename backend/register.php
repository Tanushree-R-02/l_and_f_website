<?php

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

// Read submitted data
$data = $_POST;
$rawData = file_get_contents("php://input");

if (empty($data)) {
    parse_str($rawData, $data);
}

// Temporary debugging
if (empty($data)) {
    echo json_encode([
        "debug_post" => array_keys($_POST),
        "debug_raw_length" => strlen($rawData),
        "debug_content_type" => $_SERVER["CONTENT_TYPE"] ?? "missing"
    ]);
    exit;
}

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

// Validate fields
if ($name === "" || $email === "" || $password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Name, email and password are required."
    ]);
    exit;
}

// Connect database
include "db.php";

// Insert user
$sql = "INSERT INTO users (name, email, password)
        VALUES ($1, $2, $3)";

$result = pg_query_params(
    $conn,
    $sql,
    [$name, $email, $password]
);

if ($result) {
    echo json_encode([
        "success" => true,
        "message" => "Registration successful"
    ]);
} else {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Registration failed"
    ]);
}
