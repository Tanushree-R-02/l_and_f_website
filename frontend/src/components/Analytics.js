
import React, { useEffect, useState } from "react";
import axios from "axios";
import "../Admin.css";

function Analytics() {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {

        axios
            .get(
                "https://l-and-f-website.onrender.com/analytics.php"
            )
            .then((response) => {

                if (response.data.success) {

                    setData(response.data);

                } else {

                    setError("Unable to load analytics.");

                }

                setLoading(false);

            })
            .catch((error) => {

                console.log(error);

                setError("Unable to connect to server.");

                setLoading(false);

            });

    }, []);


    if (loading) {

        return (
            <div className="admin-page">

                <div className="admin-content">

                    <h1>Analytics</h1>

                    <p>
                        Loading analytics...
                    </p>

                </div>

            </div>
        );
    }


    if (error) {

        return (
            <div className="admin-page">

                <div className="admin-content">

                    <h1>Analytics</h1>

                    <p className="error-message">
                        {error}
                    </p>

                </div>

            </div>
        );
    }


    return (

        <div className="admin-page">

            <div className="admin-content">


                {/* PAGE HEADER */}

                <div className="analytics-header">

                    <div>

                        <p className="dashboard-label">
                            SYSTEM ANALYTICS
                        </p>

                        <h1>
                            Analytics
                        </h1>

                        <p className="analytics-subtitle">
                            Overview of Lost and Found activities
                        </p>

                    </div>

                </div>



                {/* SUMMARY CARDS */}

                <div className="analytics-summary-grid">


                    <div className="analytics-stat-card">

                        <p className="analytics-stat-label">
                            LOST REPORTS
                        </p>

                        <h2>
                            {data.lost_items}
                        </h2>

                        <p className="analytics-stat-text">
                            Items reported as lost
                        </p>

                    </div>



                    <div className="analytics-stat-card">

                        <p className="analytics-stat-label">
                            FOUND REPORTS
                        </p>

                        <h2>
                            {data.found_items}
                        </h2>

                        <p className="analytics-stat-text">
                            Items reported as found
                        </p>

                    </div>



                    <div className="analytics-stat-card">

                        <p className="analytics-stat-label">
                            CLAIMS SUBMITTED
                        </p>

                        <h2>
                            {data.total_claims}
                        </h2>

                        <p className="analytics-stat-text">
                            Claims submitted by users
                        </p>

                    </div>



                    <div className="analytics-stat-card">

                        <p className="analytics-stat-label">
                            APPROVED CLAIMS
                        </p>

                        <h2>
                            {data.approved_claims}
                        </h2>

                        <p className="analytics-stat-text">
                            Claims successfully approved
                        </p>

                    </div>

                </div>



                {/* REPORT DISTRIBUTION */}

                <div className="analytics-section">

                    <div className="analytics-section-header">

                        <div>

                            <h2>
                                Reports Overview
                            </h2>

                            <p>
                                Distribution of lost and found reports
                            </p>

                        </div>

                    </div>


                    {/* LOST */}

                    <div className="analytics-progress-item">

                        <div className="analytics-progress-header">

                            <div>

                                <span>
                                    Lost Items
                                </span>

                                <small>
                                    {data.lost_items} reports
                                </small>

                            </div>

                            <strong>
                                {data.lost_percentage}%
                            </strong>

                        </div>


                        <div className="analytics-progress-track">

                            <div
                                className="analytics-progress-fill lost-analytics"
                                style={{
                                    width: `${data.lost_percentage}%`
                                }}
                            >
                            </div>

                        </div>

                    </div>



                    {/* FOUND */}

                    <div className="analytics-progress-item">

                        <div className="analytics-progress-header">

                            <div>

                                <span>
                                    Found Items
                                </span>

                                <small>
                                    {data.found_items} reports
                                </small>

                            </div>

                            <strong>
                                {data.found_percentage}%
                            </strong>

                        </div>


                        <div className="analytics-progress-track">

                            <div
                                className="analytics-progress-fill found-analytics"
                                style={{
                                    width: `${data.found_percentage}%`
                                }}
                            >
                            </div>

                        </div>

                    </div>

                </div>



                {/* CLAIM ANALYTICS */}

                <div className="analytics-section">

                    <div className="analytics-section-header">

                        <div>

                            <h2>
                                Claim Overview
                            </h2>

                            <p>
                                Status of submitted claims
                            </p>

                        </div>

                    </div>


                    <div className="claim-overview">


                        <div className="claim-number-box">

                            <span>
                                Total Claims
                            </span>

                            <strong>
                                {data.total_claims}
                            </strong>

                        </div>


                        <div className="claim-number-box">

                            <span>
                                Approved Claims
                            </span>

                            <strong>
                                {data.approved_claims}
                            </strong>

                        </div>


                        <div className="claim-number-box">

                            <span>
                                Approval Rate
                            </span>

                            <strong>
                                {data.approved_percentage}%
                            </strong>

                        </div>

                    </div>


                    <div className="analytics-progress-item claim-progress">

                        <div className="analytics-progress-header">

                            <span>
                                Approved Claims
                            </span>

                            <strong>
                                {data.approved_percentage}%
                            </strong>

                        </div>


                        <div className="analytics-progress-track">

                            <div
                                className="analytics-progress-fill approved-analytics"
                                style={{
                                    width: `${data.approved_percentage}%`
                                }}
                            >
                            </div>

                        </div>

                    </div>

                </div>



                {/* INSIGHTS */}

                <div className="analytics-section">

                    <div className="analytics-section-header">

                        <div>

                            <h2>
                                Insights
                            </h2>

                            <p>
                                Key information from current reports
                            </p>

                        </div>

                    </div>


                    <div className="analytics-insights-grid">


                        <div className="analytics-insight-card">

                            <span>
                                MOST LOST CATEGORY
                            </span>

                            <h3>
                                {data.insights.most_lost_category}
                            </h3>

                        </div>



                        <div className="analytics-insight-card">

                            <span>
                                HIGHEST REPORT LOCATION
                            </span>

                            <h3>
                                {data.insights.top_location}
                            </h3>

                        </div>



                        <div className="analytics-insight-card">

                            <span>
                                MOST CLAIMED CATEGORY
                            </span>

                            <h3>
                                {data.insights.most_claimed_category}
                            </h3>

                        </div>

                    </div>

                </div>


            </div>

        </div>
    );
}

export default Analytics;


