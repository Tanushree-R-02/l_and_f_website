
<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

$name = $_POST["name"];
$email = $_POST["email"];
$password = $_POST["password"];

$sql = "INSERT INTO users (name, email, password)
        VALUES ($1, $2, $3)";

$result = pg_query_params(
    $conn,
    $sql,
    [$name, $email, $password]
);

if ($result) {
    echo "Registration successful";
} else {
    echo "Registration failed";
}

