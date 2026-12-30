
import { IMAGE_BASE } from "../config";

import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function ItemDetails() {
    const { id } = useParams();

    const [item, setItem] = useState(null);
    const [message, setMessage] = useState("");
    const [previousClaim, setPreviousClaim] = useState(null);
    const [verifiedLostReports, setVerifiedLostReports] = useState([]);
    const [selectedLostReportId, setSelectedLostReportId] = useState("");
    const [approvedClaim, setApprovedClaim] = useState(null);

    const navigate = useNavigate();
    const userId = localStorage.getItem("user_id");

    const getItemDetails = useCallback(async () => {
        try {
            const itemsResponse = await axios.get(
                "https://l-and-f-website.onrender.com/items.php"
            );

            const allItems = itemsResponse.data;

            const foundItem = allItems.find(
                (currentItem) =>
                    currentItem.id.toString() === id
            );

            setItem(foundItem);

            setPreviousClaim(null);
            setVerifiedLostReports([]);
            setSelectedLostReportId("");
            setApprovedClaim(null);

            if (
                foundItem &&
                foundItem.item_type.toLowerCase() === "found"
            ) {
                const claimsResponse = await axios.get(
                    "https://l-and-f-website.onrender.com/claims.php"
                );

                const allClaims = Array.isArray(claimsResponse.data)
                    ? claimsResponse.data
                    : [];

                // Check whether another claim is already Approved
                const approved = allClaims.find(
                    (claim) =>
                        String(claim.item_id) === String(id) &&
                        String(claim.status).trim().toLowerCase() === "approved"
                );

                setApprovedClaim(approved || null);

                if (userId) {

                    // Find this user's latest claim for this item
                    const userClaim = allClaims
                        .filter(
                            (claim) =>
                                String(claim.user_id) === String(userId) &&
                                String(claim.item_id) === String(id)
                        )
                        .sort(
                            (a, b) =>
                                new Date(b.created_at) -
                                new Date(a.created_at)
                        )[0];

                    if (
                        userClaim &&
                        (
                            userClaim.status === "Pending" ||
                            userClaim.status === "Approved"
                        )
                    ) {
                        setPreviousClaim(userClaim);
                    }

                    // Find all matching Verified Lost reports
                    // belonging to the logged-in student
                    const verifiedReports = allItems.filter(
                        (currentItem) =>
                            String(currentItem.posted_by) === String(userId) &&
                            currentItem.item_type.toLowerCase() === "lost" &&
                            String(currentItem.item_name || "").trim().toLowerCase() ===
                            String(foundItem.item_name || "").trim().toLowerCase() &&
                            String(currentItem.category || "").trim().toLowerCase() ===
                            String(foundItem.category || "").trim().toLowerCase() &&
                            String(currentItem.verification_status || "")
                                .trim()
                                .toLowerCase() === "verified"
                    );

                    setVerifiedLostReports(verifiedReports);

                    // Automatically select when there is only one report
                    if (verifiedReports.length === 1) {
                        setSelectedLostReportId(
                            String(verifiedReports[0].id)
                        );
                    }
                }
            }

        } catch (error) {
            console.log("Error loading item:", error);
        }
    }, [id, userId]);

    useEffect(() => {
        getItemDetails();
    }, [getItemDetails]);

    const submitClaim = async (e) => {
        e.preventDefault();

        if (!userId) {
            alert("Please login first");
            return;
        }

        if (!item) {
            return;
        }

        if (
            item.item_type === "Found" &&
            item.posted_by &&
            item.posted_by.toString() === userId
        ) {
            alert(
                "You cannot claim an item that you reported as found."
            );
            return;
        }

        if (verifiedLostReports.length === 0) {
            alert(
                "You can claim a found item only after your matching Lost item report has been verified by the admin."
            );
            return;
        }

        if (!selectedLostReportId) {
            alert("Please select your Verified Lost item report.");
            return;
        }

        try {
            // Check claims again before submitting
            const claimsResponse = await axios.get(
                "https://l-and-f-website.onrender.com/claims.php"
            );

            const allClaims = Array.isArray(claimsResponse.data)
                ? claimsResponse.data
                : [];

            // Do not allow another claim if this Found item is already Approved
            const alreadyApproved = allClaims.find(
                (claim) =>
                    String(claim.item_id) === String(id) &&
                    String(claim.status).trim().toLowerCase() === "approved"
            );

            if (alreadyApproved) {
                alert(
                    "This item has already been claimed and approved. You cannot submit another claim."
                );

                setApprovedClaim(alreadyApproved);
                return;
            }

            // Check this user's previous claim
            const existingClaim = allClaims
                .filter(
                    (claim) =>
                        String(claim.user_id) === String(userId) &&
                        String(claim.item_id) === String(id)
                )
                .sort(
                    (a, b) =>
                        new Date(b.created_at) -
                        new Date(a.created_at)
                )[0];

            if (
                existingClaim &&
                (
                    existingClaim.status === "Pending" ||
                    existingClaim.status === "Approved"
                )
            ) {
                if (existingClaim.status === "Pending") {
                    alert(
                        "You have already claimed this item. Please wait until your claim is rejected before submitting another claim."
                    );
                } else {
                    alert(
                        "Your claim for this item has already been approved."
                    );
                }

                setPreviousClaim(existingClaim);
                return;
            }

            const formData = new URLSearchParams();

            formData.append("item_id", id);
            formData.append("user_id", userId);
            formData.append("lost_item_id", selectedLostReportId);
            formData.append("claim_message", message);

            const response = await axios.post(
                "https://l-and-f-website.onrender.com/claims.php",
                formData
            );

            alert(response.data);

            setMessage("");

            navigate("/claims");

        } catch (error) {
            console.log("Claim submission error:", error);

            alert(
                error.response && error.response.data
                    ? error.response.data
                    : "Claim submission failed"
            );
        }
    };

    if (!item) {
        return (
            <div className="page">
                <div className="empty-box">
                    <h2>Item not found</h2>

                    <p>
                        The item you are looking for
                        does not exist.
                    </p>
                </div>
            </div>
        );
    }

    const isOwnFoundItem =
        item.item_type === "Found" &&
        item.posted_by &&
        item.posted_by.toString() === userId;

    const reporterName =
        item.user_name || "User";

    const reporterInitial =
        reporterName.charAt(0).toUpperCase();

    return (
        <div className="page">

            <button
                className="back-button"
                onClick={() => navigate("/browse")}
            >
                ← Back to Browse
            </button>

            <div className="details-card">

                <div className="details-header">

                    <span
                        className={
                            item.item_type === "Lost"
                                ? "type-badge lost-badge"
                                : "type-badge found-badge"
                        }
                    >
                        {item.item_type}
                    </span>

                    <h1>
                        {item.item_name}
                    </h1>

                </div>

                {/* IMAGE */}

                {item.image &&
                    item.image.trim() !== "" ? (

                    <div className="details-image">

                        <img
                            src={
                                IMAGE_BASE +
                                item.image
                            }
                            alt={item.item_name}
                            onError={(e) => {
                                e.target.style.display = "none";

                                e.target.parentElement.innerHTML =
                                    "<span>Image not available</span>";
                            }}
                        />

                    </div>

                ) : (

                    <div className="details-image no-image">

                        <span>
                            Image not provided
                        </span>

                    </div>

                )}

                {/* REPORTED BY */}

                <div className="reported-user details-reporter">

                    <div className="user-avatar">
                        {reporterInitial}
                    </div>

                    <div className="user-details">

                        <span className="reported-label">
                            Reported by
                        </span>

                        <strong>
                            {reporterName}
                        </strong>

                    </div>

                </div>

                {/* ITEM INFORMATION */}

                <div className="details-info">

                    <div>
                        <span>Category</span>

                        <strong>
                            {item.category}
                        </strong>
                    </div>

                    <div>
                        <span>Location</span>

                        <strong>
                            {item.location}
                        </strong>
                    </div>

                    <div>
                        <span>Date Reported</span>

                        <strong>
                            {item.created_at
                                ? new Date(
                                    item.created_at
                                ).toLocaleDateString()
                                : "-"
                            }
                        </strong>
                    </div>

                </div>

                {/* DESCRIPTION */}

                <div className="details-description">

                    <h3>
                        Description
                    </h3>

                    <p>
                        {item.description ||
                            "No description provided."
                        }
                    </p>

                </div>

                {/* CLAIM SECTION */}

                {item.item_type === "Found" &&
                    !isOwnFoundItem && (

                        <div className="claim-section">

                            <h2>
                                Claim This Item
                            </h2>

                            {approvedClaim ? (

                                <div className="claim-existing-message">

                                    <h3>
                                        Item Already Claimed
                                    </h3>

                                    <p>
                                        Another student's claim for this item
                                        has already been approved.
                                    </p>

                                    <strong>
                                        Status: Approved
                                    </strong>

                                </div>

                            ) : verifiedLostReports.length === 0 ? (

                                <div className="claim-existing-message">

                                    <h3>
                                        Verification Required
                                    </h3>

                                    <p>
                                        You can submit a claim only after
                                        your matching Lost item report
                                        has been verified by the admin.
                                    </p>

                                </div>

                            ) : previousClaim ? (

                                <div className="claim-existing-message">

                                    {previousClaim.status === "Pending" ? (

                                        <>
                                            <h3>
                                                Claim Already Submitted
                                            </h3>

                                            <p>
                                                You have already
                                                submitted a claim
                                                for this item.
                                            </p>

                                            <p>
                                                Please wait for the
                                                admin to review your
                                                claim.
                                            </p>

                                            <strong>
                                                Status: Pending
                                            </strong>
                                        </>

                                    ) : (

                                        <>
                                            <h3>
                                                Claim Approved
                                            </h3>

                                            <p>
                                                Your claim for this
                                                item has already been
                                                approved.
                                            </p>

                                            <strong>
                                                Status: Approved
                                            </strong>
                                        </>

                                    )}

                                </div>

                            ) : (

                                <>
                                    <p>
                                        If you believe this item
                                        belongs to you, explain why.
                                    </p>

                                    <form
                                        onSubmit={submitClaim}
                                    >

                                        {verifiedLostReports.length > 1 && (

                                            <div>
                                                <label>
                                                    Select your Verified Lost item report
                                                </label>

                                                <select
                                                    value={selectedLostReportId}
                                                    onChange={(e) =>
                                                        setSelectedLostReportId(
                                                            e.target.value
                                                        )
                                                    }
                                                    required
                                                >
                                                    <option value="">
                                                        Select Lost report
                                                    </option>

                                                    {verifiedLostReports.map(
                                                        (report) => (
                                                            <option
                                                                key={report.id}
                                                                value={report.id}
                                                            >
                                                                {report.item_name} - Report ID: {report.id}
                                                            </option>
                                                        )
                                                    )}

                                                </select>
                                            </div>

                                        )}

                                        <textarea
                                            placeholder="Enter your claim message..."
                                            value={message}
                                            onChange={(e) =>
                                                setMessage(
                                                    e.target.value
                                                )
                                            }
                                            required
                                            rows="5"
                                        />

                                        <button
                                            type="submit"
                                            className="primary-button"
                                        >
                                            Submit Claim
                                        </button>

                                    </form>
                                </>

                            )}

                        </div>

                    )}

                {/* OWN FOUND ITEM */}

                {isOwnFoundItem && (

                    <div className="own-item-message">

                        <h3>
                            You reported this item as found
                        </h3>

                        <p>
                            This is your found item report.
                            Other students can submit a claim
                            if they believe it belongs to them.
                        </p>

                    </div>

                )}

            </div>

        </div>
    );
}

export default ItemDetails;

