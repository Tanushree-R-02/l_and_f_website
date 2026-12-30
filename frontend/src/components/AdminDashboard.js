
import React, { useEffect, useState } from "react";
import axios from "axios";
import "../Admin.css";

function AdminDashboard() {

    const [data, setData] = useState({
        lost: 0,
        found: 0,
        claims: 0,
        successful: 0
    });

    useEffect(() => {
        getDashboardData();
    }, []);

    const getDashboardData = async () => {

        try {

            const response = await axios.get(
                "https://l-and-f-website.onrender.com/analytics.php"
            );

            console.log("Analytics response:", response.data);

            setData({
                lost: Number(response.data.lost_items) || 0,
                found: Number(response.data.found_items) || 0,
                claims: Number(response.data.total_claims) || 0,
                successful: Number(response.data.approved_claims) || 0
            });

        } catch (error) {

            console.log("Analytics error:", error);

        }
    };


    const totalItems = data.lost + data.found;

    const lostPercentage =
        totalItems > 0
            ? Math.round((data.lost / totalItems) * 100)
            : 0;

    const foundPercentage =
        totalItems > 0
            ? Math.round((data.found / totalItems) * 100)
            : 0;

    const successPercentage =
        data.claims > 0
            ? Math.round((data.successful / data.claims) * 100)
            : 0;

    const pendingClaims = data.claims - data.successful;


    return (

        <div className="admin-page">

            {/* HEADER */}

            <div className="professional-header">

                <div>

                    <p className="dashboard-label">
                        ADMINISTRATION
                    </p>

                    <h1>
                        Admin Dashboard
                    </h1>

                    <p className="admin-page-subtitle">
                        Welcome to Stella Maris Lost and Found Administration.
                    </p>

                </div>

            </div>


            {/* SUMMARY CARDS */}

            <div className="admin-summary-grid">

                <div className="professional-stat-card">

                    <div className="stat-top">

                        <span className="stat-label">
                            LOST REPORTS
                        </span>

                    </div>

                    <div className="stat-number">
                        {data.lost}
                    </div>

                    <p className="stat-description">
                        Items reported as lost
                    </p>

                    <div className="stat-line lost-line"></div>

                </div>


                <div className="professional-stat-card">

                    <div className="stat-top">

                        <span className="stat-label">
                            FOUND REPORTS
                        </span>

                    </div>

                    <div className="stat-number">
                        {data.found}
                    </div>

                    <p className="stat-description">
                        Items reported as found
                    </p>

                    <div className="stat-line found-line"></div>

                </div>


                <div className="professional-stat-card">

                    <div className="stat-top">

                        <span className="stat-label">
                            TOTAL CLAIMS
                        </span>

                    </div>

                    <div className="stat-number">
                        {data.claims}
                    </div>

                    <p className="stat-description">
                        Claims submitted by users
                    </p>

                    <div className="stat-line claims-line"></div>

                </div>


                <div className="professional-stat-card">

                    <div className="stat-top">

                        <span className="stat-label">
                            SUCCESSFUL CLAIMS
                        </span>

                    </div>

                    <div className="stat-number">
                        {data.successful}
                    </div>

                    <p className="stat-description">
                        Claims successfully approved
                    </p>

                    <div className="stat-line success-line"></div>

                </div>

            </div>


            {/* REPORTS OVERVIEW */}

            <div className="professional-grid">

                <div className="professional-panel">

                    <div className="panel-heading">

                        <div>

                            <h2>
                                Reports Overview
                            </h2>

                            <p>
                                Distribution of lost and found reports
                            </p>

                        </div>

                        <span className="panel-tag">
                            LIVE
                        </span>

                    </div>


                    <div className="professional-progress">

                        <div className="progress-heading">

                            <span>
                                Lost Reports
                            </span>

                            <strong>
                                {lostPercentage}%
                            </strong>

                        </div>

                        <div className="professional-progress-bg">

                            <div
                                className="professional-progress-fill lost-fill"
                                style={{
                                    width: `${lostPercentage}%`
                                }}
                            ></div>

                        </div>

                    </div>


                    <div className="professional-progress">

                        <div className="progress-heading">

                            <span>
                                Found Reports
                            </span>

                            <strong>
                                {foundPercentage}%
                            </strong>

                        </div>

                        <div className="professional-progress-bg">

                            <div
                                className="professional-progress-fill found-fill"
                                style={{
                                    width: `${foundPercentage}%`
                                }}
                            ></div>

                        </div>

                    </div>


                    <div className="professional-progress">

                        <div className="progress-heading">

                            <span>
                                Successful Claims
                            </span>

                            <strong>
                                {successPercentage}%
                            </strong>

                        </div>

                        <div className="professional-progress-bg">

                            <div
                                className="professional-progress-fill success-fill"
                                style={{
                                    width: `${successPercentage}%`
                                }}
                            ></div>

                        </div>

                    </div>

                </div>


                {/* SYSTEM SUMMARY */}

                <div className="professional-panel">

                    <div className="panel-heading">

                        <div>

                            <h2>
                                System Summary
                            </h2>

                            <p>
                                Current platform activity
                            </p>

                        </div>

                    </div>


                    <div className="summary-row">

                        <span>
                            Total reported items
                        </span>

                        <strong>
                            {totalItems}
                        </strong>

                    </div>


                    <div className="summary-row">

                        <span>
                            Total claims
                        </span>

                        <strong>
                            {data.claims}
                        </strong>

                    </div>


                    <div className="summary-row">

                        <span>
                            Approved claims
                        </span>

                        <strong className="approved-number">
                            {data.successful}
                        </strong>

                    </div>


                    <div className="summary-row">

                        <span>
                            Pending claims
                        </span>

                        <strong className="pending-number">
                            {pendingClaims}
                        </strong>

                    </div>

                </div>

            </div>


            {/* ADMINISTRATION */}

            <div className="professional-panel controls-panel">

                <div className="panel-heading">

                    <div>

                        <h2>
                            Administration
                        </h2>

                        <p>
                            Manage the main areas of the Lost and Found system.
                        </p>

                    </div>

                </div>


                <div className="professional-controls">

                    <div className="control-card">

                        <div>

                            <h3>
                                Claims Management
                            </h3>

                            <p>
                                Review and manage user claims.
                            </p>

                        </div>

                    </div>


                    <div className="control-card">

                        <div>

                            <h3>
                                Item Verification
                            </h3>

                            <p>
                                Verify reported lost items.
                            </p>

                        </div>

                    </div>


                    <div className="control-card">

                        <div>

                            <h3>
                                User Management
                            </h3>

                            <p>
                                Manage registered users.
                            </p>

                        </div>

                    </div>


                    <div className="control-card">

                        <div>

                            <h3>
                                Analytics
                            </h3>

                            <p>
                                View detailed platform analytics.
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default AdminDashboard;

