<?php
// Copy this file to db.php and enter your own database password.
$conn = pg_connect(
    "host=localhost port=5432 dbname=lost_found_campus user=postgres password=YOUR_PASSWORD"
);

if ($conn === false) {
    die("Database connection failed");
}
