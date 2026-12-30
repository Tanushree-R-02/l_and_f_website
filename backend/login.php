
<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    exit;
}


$email = $_POST["email"] ?? "";
$password = $_POST["password"] ?? "";
$login_type = $_POST["login_type"] ?? "user";


/* =========================
   CHECK EMPTY FIELDS
========================= */

if ($email == "" || $password == "") {

    echo json_encode([
        "success" => false,
        "message" => "Please enter email and password."
    ]);

    exit;
}


/* =========================
   ADMIN LOGIN
========================= */

if ($login_type == "admin") {

    /* Check admins created in database */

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


    if (pg_num_rows($adminResult) == 0) {

        echo json_encode([
            "success" => false,
            "message" => "Invalid admin email or password."
        ]);

        exit;
    }


    $admin = pg_fetch_assoc($adminResult);


    /* Blocked admin check */

    if ($admin["status"] == "Blocked") {

        echo json_encode([
            "success" => false,
            "message" => "Your admin account has been blocked."
        ]);

        exit;
    }


    /* Password check */

    if ($password !== $admin["password"]) {

        echo json_encode([
            "success" => false,
            "message" => "Invalid admin email or password."
        ]);

        exit;
    }


    /* New admin login successful */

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


/* =========================
   NORMAL USER LOGIN
========================= */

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


if (pg_num_rows($result) == 0) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password."
    ]);

    exit;
}


$user = pg_fetch_assoc($result);


/* =========================
   BLOCKED USER CHECK
========================= */

if ($user["status"] == "Blocked") {

    echo json_encode([
        "success" => false,
        "message" => "Your account has been blocked."
    ]);

    exit;
}


/* =========================
   ADMIN ACCOUNT CHECK
========================= */

if (strtolower($user["role"]) == "admin") {

    echo json_encode([
        "success" => false,
        "message" => "Please use Admin Login for this account."
    ]);

    exit;
}


/* =========================
   PASSWORD CHECK
========================= */

if ($password !== $user["password"]) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password."
    ]);

    exit;
}


/* =========================
   NORMAL LOGIN SUCCESS
========================= */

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

?>


