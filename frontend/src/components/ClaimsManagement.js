import { IMAGE_BASE } from "../config";
import React, { useEffect, useState } from "react";
import axios from "axios";
import "../Admin.css";

function ClaimsManagement() {

    const [claims, setClaims] = useState([]);

    useEffect(() => {
        getClaims();
    }, []);

    const getClaims = async () => {

        try {

            const response = await axios.get(
                "https://l-and-f-website.onrender.com/claims_admin.php"
            );

            if (Array.isArray(response.data)) {

                setClaims(response.data);

            } else {

                setClaims([]);

                alert(
                    response.data.message ||
                    "Unable to load claims."
                );
            }

        } catch (error) {

            console.log(error);

            setClaims([]);

            alert("Unable to load claims.");
        }
    };


    const updateClaim = async (claimId, status) => {

        try {

            const response = await axios.post(
                "https://l-and-f-website.onrender.com/claims_admin.php",
                {
                    claim_id: claimId,
                    status: status
                }
            );

            if (response.data.success) {

                alert(response.data.message);

                getClaims();

            } else {

                alert(response.data.message);
            }

        } catch (error) {

            console.log(error);

            if (error.response) {
                console.log(error.response.data);
            }

            alert("Unable to update claim.");
        }
    };


    const totalClaims = claims.length;

    const pendingClaims = claims.filter(
        claim => claim.status === "Pending"
    ).length;

    const approvedClaims = claims.filter(
        claim => claim.status === "Approved"
    ).length;

    const rejectedClaims = claims.filter(
        claim => claim.status === "Rejected"
    ).length;


    return (

        <div className="admin-page">

            <h1>Claim Management</h1>

            <p className="admin-page-subtitle">
                Review and manage item claims submitted by users.
            </p>


            {/* SUMMARY CARDS */}

            <div className="admin-summary-grid">

                <div className="admin-summary-card">
                    <h3>Total Claims</h3>
                    <p>{totalClaims}</p>
                </div>

                <div className="admin-summary-card">
                    <h3>Pending</h3>
                    <p>{pendingClaims}</p>
                </div>

                <div className="admin-summary-card">
                    <h3>Approved</h3>
                    <p>{approvedClaims}</p>
                </div>

                <div className="admin-summary-card">
                    <h3>Rejected</h3>
                    <p>{rejectedClaims}</p>
                </div>

            </div>


            {/* CLAIM LIST */}

            <div className="claims-admin-list">

                {claims.length === 0 ? (

                    <div className="empty-admin-box">
                        No claims found.
                    </div>

                ) : (

                    claims.map(claim => (

                        <div
                            className="admin-claim-card"
                            key={claim.id}
                        >

                            {/* ITEM IMAGES */}

                            <div className="admin-claim-images">

                                {/* FOUND ITEM */}

                                <div className="admin-claim-image">

                                    <h3>Found Item</h3>

                                    {claim.image &&
                                        claim.image.trim() !== "" ? (

                                        <img
                                            src={
                                                IMAGE_BASE +
                                                claim.image
                                            }
                                            alt={claim.item_name}
                                        />

                                    ) : (

                                        <div className="no-item-image">
                                            No Image
                                        </div>

                                    )}

                                </div>


                                {/* LOST ITEM */}

                                <div className="admin-claim-image">

                                    <h3>Lost Item</h3>

                                    {claim.lost_item_image &&
                                        claim.lost_item_image.trim() !== "" ? (

                                        <img
                                            src={
                                                IMAGE_BASE +
                                                claim.lost_item_image
                                            }
                                            alt="Lost item"
                                        />

                                    ) : (

                                        <div className="no-item-image">
                                            No Image
                                        </div>

                                    )}

                                </div>

                            </div>


                            {/* CLAIM DETAILS */}

                            <div className="admin-claim-details">

                                <h2>
                                    {claim.item_name}
                                </h2>


                                {/* CATEGORY */}

                                <p>
                                    <strong>Category:</strong>{" "}
                                    {claim.category}
                                </p>


                                {/* DESCRIPTION */}

                                <p>
                                    <strong>Description:</strong>{" "}
                                    {claim.description ||
                                        "Not available"}
                                </p>


                                {/* LOCATION */}

                                <p>
                                    <strong>Location:</strong>{" "}
                                    {claim.location ||
                                        "Not available"}
                                </p>


                                {/* REPORTED BY */}

                                <div className="claim-person-box">

                                    <h3>Reported By</h3>

                                    <p>
                                        <strong>Name:</strong>{" "}
                                        {claim.reporter_name ||
                                            "Not available"}
                                    </p>

                                    <p>
                                        <strong>Email:</strong>{" "}
                                        {claim.reporter_email ||
                                            "Not available"}
                                    </p>

                                </div>


                                {/* LOST ITEM STATUS */}

                                <p>
                                    <strong>Lost Item Status:</strong>{" "}

                                    <span
                                        className={
                                            String(
                                                claim.lost_item_status || ""
                                            )
                                                .trim()
                                                .toLowerCase() === "verified"
                                                ? "status approved"

                                                : String(
                                                    claim.lost_item_status || ""
                                                )
                                                    .trim()
                                                    .toLowerCase() === "rejected"
                                                    ? "status rejected"

                                                    : "status pending"
                                        }
                                    >

                                        {claim.lost_item_status ||
                                            "Pending"}

                                    </span>

                                </p>


                                {/* CLAIMED BY */}

                                <div className="claim-person-box">

                                    <h3>Claimed By</h3>

                                    <p>
                                        <strong>Name:</strong>{" "}
                                        {claim.claimant_name ||
                                            "Not available"}
                                    </p>

                                    <p>
                                        <strong>Email:</strong>{" "}
                                        {claim.claimant_email ||
                                            "Not available"}
                                    </p>

                                </div>


                                {/* CLAIM MESSAGE */}

                                <p>
                                    <strong>Claim Message:</strong>{" "}
                                    {claim.claim_message ||
                                        "No message provided"}
                                </p>


                                {/* SUBMITTED */}

                                <p>
                                    <strong>Submitted:</strong>{" "}
                                    {claim.created_at}
                                </p>


                                {/* CLAIM STATUS */}

                                <p>
                                    <strong>Claim Status:</strong>{" "}

                                    <span
                                        className={
                                            claim.status === "Approved"
                                                ? "status approved"

                                                : claim.status === "Rejected"
                                                    ? "status rejected"

                                                    : "status pending"
                                        }
                                    >

                                        {claim.status}

                                    </span>

                                </p>


                                {/* ADMIN ACTIONS */}

                                {claim.status === "Pending" && (

                                    <div className="claim-admin-actions">

                                        <button
                                            className="admin-action-btn verify-btn"
                                            onClick={() =>
                                                updateClaim(
                                                    claim.id,
                                                    "Approved"
                                                )
                                            }
                                        >
                                            Approve
                                        </button>


                                        <button
                                            className="admin-action-btn reject-btn"
                                            onClick={() =>
                                                updateClaim(
                                                    claim.id,
                                                    "Rejected"
                                                )
                                            }
                                        >
                                            Reject
                                        </button>

                                    </div>

                                )}

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default ClaimsManagement;
