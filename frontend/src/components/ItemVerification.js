import { IMAGE_BASE } from "../config";

import React, { useEffect, useState } from "react";
import axios from "axios";

function ItemVerification() {

    const [items, setItems] = useState([]);
    const [selectedRejectItem, setSelectedRejectItem] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API = "https://l-and-f-website.onrender.com/item_verification.php";

    // Fetch Lost items
    const fetchItems = () => {

        setLoading(true);
        setError("");

        axios.get(API)
            .then((response) => {

                console.log("PHP Response:", response.data);

                if (Array.isArray(response.data)) {

                    setItems(response.data);

                } else {

                    console.error("Invalid API response:", response.data);

                    setItems([]);
                    setError(
                        response.data.message ||
                        "The server did not return a list of items."
                    );

                }

            })
            .catch((error) => {

                console.error("Fetch error:", error);

                setItems([]);
                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to connect to the server."
                );

            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchItems();
    }, []);

    // Verify item
    const verifyItem = (itemId) => {

        const formData = new FormData();

        formData.append("item_id", itemId);
        formData.append("status", "Verified");

        axios.post(API, formData)
            .then((response) => {

                if (response.data.success) {

                    alert("Item verified successfully!");
                    fetchItems();

                } else {

                    alert(response.data.message || "Unable to verify item");

                }

            })
            .catch((error) => {

                console.error("Verification error:", error);
                alert("Something went wrong!");

            });
    };

    // Open rejection form
    const openRejectBox = (itemId) => {

        setSelectedRejectItem(String(itemId));
        setRejectionReason("");

    };

    // Cancel rejection
    const cancelReject = () => {

        setSelectedRejectItem(null);
        setRejectionReason("");

    };

    // Reject item with reason
    const rejectItem = (itemId) => {

        if (rejectionReason.trim() === "") {

            alert("Please enter a rejection reason");
            return;

        }

        const formData = new FormData();

        formData.append("item_id", itemId);
        formData.append("status", "Rejected");
        formData.append("rejection_reason", rejectionReason);

        axios.post(API, formData)
            .then((response) => {

                if (response.data.success) {

                    alert("Item rejected successfully!");

                    setSelectedRejectItem(null);
                    setRejectionReason("");

                    fetchItems();

                } else {

                    alert(response.data.message || "Unable to reject item");

                }

            })
            .catch((error) => {

                console.error("Rejection error:", error);
                alert("Something went wrong!");

            });
    };

    // Get image URL
    const getImageUrl = (image) => {

        if (!image) {
            return "";
        }

        if (image.startsWith("http")) {
            return image;
        }

        return IMAGE_BASE + image;
    };

    const safeItems = Array.isArray(items) ? items : [];

    return (

        <div className="admin-page">

            <div className="verification-header">

                <h1>Item Verification</h1>

                <p>
                    Review and verify lost item reports submitted by students.
                </p>

            </div>

            {loading ? (

                <div className="empty-admin-box">
                    Loading items...
                </div>

            ) : error ? (

                <div className="empty-admin-box">
                    {error}
                </div>

            ) : safeItems.length === 0 ? (

                <div className="empty-admin-box">
                    No lost items available for verification.
                </div>

            ) : (

                <div className="verification-list">

                    {safeItems.map((item) => (

                        <div className="verification-card" key={item.id}>

                            <div className="verification-image">

                                {item.image ? (

                                    <img
                                        src={getImageUrl(item.image)}
                                        alt={item.item_name}
                                    />

                                ) : (

                                    <div className="no-item-image">
                                        No Image
                                    </div>

                                )}

                            </div>

                            <div className="verification-details">

                                <h2>{item.item_name}</h2>

                                <div className="verification-info">

                                    <p>
                                        <strong>Category:</strong>{" "}
                                        {item.category}
                                    </p>

                                    <p>
                                        <strong>Location:</strong>{" "}
                                        {item.location}
                                    </p>

                                    <p>
                                        <strong>Description:</strong>{" "}
                                        {item.description}
                                    </p>

                                    <p>
                                        <strong>Reported By:</strong>{" "}
                                        {item.posted_by_name || "Unknown"}
                                    </p>

                                    <p>
                                        <strong>Email:</strong>{" "}
                                        {item.posted_by_email || "Not available"}
                                    </p>

                                    <p>
                                        <strong>Date:</strong>{" "}
                                        {item.created_at
                                            ? new Date(item.created_at).toLocaleDateString()
                                            : "Not available"}
                                    </p>

                                </div>

                                <p>
                                    <strong>Status:</strong>{" "}

                                    <span
                                        className={
                                            "status " +
                                            (
                                                item.verification_status === "Verified"
                                                    ? "approved"
                                                    : item.verification_status === "Rejected"
                                                        ? "rejected"
                                                        : "pending"
                                            )
                                        }
                                    >
                                        {item.verification_status || "Pending"}
                                    </span>
                                </p>

                                {/* Rejection reason */}
                                {item.verification_status === "Rejected" &&
                                    item.rejection_reason && (

                                        <div className="rejection-message">

                                            <strong>Rejection Reason:</strong>

                                            <p>{item.rejection_reason}</p>

                                        </div>

                                    )}

                                {/* Verify and Reject buttons */}
                                {item.verification_status === "Pending" && (

                                    <div className="verification-actions">

                                        <button
                                            className="admin-action-btn verify-btn"
                                            onClick={() => verifyItem(item.id)}
                                        >
                                            Verify
                                        </button>

                                        <button
                                            className="admin-action-btn reject-btn"
                                            onClick={() => openRejectBox(item.id)}
                                        >
                                            Reject
                                        </button>

                                    </div>

                                )}

                                {/* Rejection form */}
                                {selectedRejectItem === String(item.id) && (

                                    <div className="rejection-form">

                                        <h3>Reason for Rejection</h3>

                                        <textarea
                                            value={rejectionReason}
                                            onChange={(e) =>
                                                setRejectionReason(e.target.value)
                                            }
                                            placeholder="Enter the reason for rejecting this lost item..."
                                            rows="4"
                                        />

                                        <div className="verification-actions">

                                            <button
                                                className="admin-action-btn reject-btn"
                                                onClick={() => rejectItem(item.id)}
                                            >
                                                Submit Rejection
                                            </button>

                                            <button
                                                className="admin-action-btn cancel-btn"
                                                onClick={cancelReject}
                                            >
                                                Cancel
                                            </button>

                                        </div>

                                    </div>

                                )}

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );
}

export default ItemVerification;

