<?php

include "db.php";

header("Access-Control-Allow-Origin: https://landfwebsite.vercel.app");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    exit;
}

/* =========================
   GET USERS
========================= */

if ($_SERVER["REQUEST_METHOD"] == "GET") {

    $sql = "
        SELECT
            id,
            name,
            email,
            role,
            COALESCE(status, 'Active') AS status
        FROM users
        ORDER BY id DESC
    ";

    $result = pg_query($conn, $sql);

    $users = [];

    while ($row = pg_fetch_assoc($result)) {
        $users[] = $row;
    }

    header("Content-Type: application/json");
    echo json_encode($users);
    exit;
}


/* =========================
   BLOCK / UNBLOCK USER
========================= */

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $user_id = $_POST["user_id"] ?? "";
    $status = $_POST["status"] ?? "";

    if ($user_id == "" || $status == "") {
        echo json_encode([
            "success" => false,
            "message" => "Invalid data"
        ]);
        exit;
    }

    /*
       Protect admin accounts.
       Admin users cannot be blocked.
    */

    $checkSql = "
        SELECT role
        FROM users
        WHERE id = $1
    ";

    $checkResult = pg_query_params(
        $conn,
        $checkSql,
        [$user_id]
    );

    $user = pg_fetch_assoc($checkResult);

    if (!$user) {
        echo json_encode([
            "success" => false,
            "message" => "User not found"
        ]);
        exit;
    }

    if (strtolower($user["role"]) == "admin") {
        echo json_encode([
            "success" => false,
            "message" => "Admin accounts cannot be blocked."
        ]);
        exit;
    }

    if ($status != "Active" && $status != "Blocked") {
        echo json_encode([
            "success" => false,
            "message" => "Invalid status"
        ]);
        exit;
    }

    $sql = "
        UPDATE users
        SET status = $1
        WHERE id = $2
    ";

    $result = pg_query_params(
        $conn,
        $sql,
        [$status, $user_id]
    );

    if ($result) {
        echo json_encode([
            "success" => true,
            "message" => "User status updated successfully"
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Unable to update user"
        ]);
    }

    exit;
}

