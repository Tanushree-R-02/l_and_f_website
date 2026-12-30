
<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}


/* =========================
   GET DATA FROM REACT
========================= */

$data = json_decode(
    file_get_contents("php://input"),
    true
);

$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$password = trim($data["password"] ?? "");


/* =========================
   CHECK EMPTY FIELDS
========================= */

if (
    $name === "" ||
    $email === "" ||
    $password === ""
) {
    echo json_encode([
        "success" => false,
        "message" => "Please fill all fields."
    ]);

    exit;
}


/* =========================
   CHECK EMAIL
========================= */

$check = pg_query_params(
    $conn,
    "SELECT id
     FROM users
     WHERE LOWER(email) = LOWER($1)",
    [$email]
);

if ($check === false) {

    echo json_encode([
        "success" => false,
        "message" => "Unable to check email."
    ]);

    exit;
}


if (pg_num_rows($check) > 0) {

    echo json_encode([
        "success" => false,
        "message" => "This email already exists."
    ]);

    exit;
}


/* =========================
   INSERT NEW ADMIN
========================= */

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


/* =========================
   CHECK RESULT
========================= */

if ($result) {

    $row = pg_fetch_assoc($result);

    echo json_encode([
        "success" => true,
        "message" => "New admin created successfully.",
        "id" => $row["id"]
    ]);
} else {

    echo json_encode([
        "success" => false,
        "message" => "Database insert failed: " . pg_last_error($conn)
    ]);
}


pg_close($conn);

?>


