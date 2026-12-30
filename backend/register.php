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

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$student_password = $data["password"] ?? "";

// Validate fields
if ($name === "" || $email === "" || $student_password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Name, email and password are required."
    ]);
    exit;
}

// Connect database
include "db.php";

// Insert student using the submitted password
$sql = "INSERT INTO users (name, email, password)
        VALUES ($1, $2, $3)";

$result = pg_query_params(
    $conn,
    $sql,
    [$name, $email, $student_password]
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
