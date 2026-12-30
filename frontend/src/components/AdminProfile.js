import React from "react";
import "../Admin.css";

function AdminProfile() {

    const adminName =
        localStorage.getItem("admin_name") || "Administrator";

    const adminEmail =
        localStorage.getItem("admin_email") || "Not available";

    const adminRole =
        localStorage.getItem("admin_role") || "Administrator";

    const adminStatus =
        localStorage.getItem("admin_status") || "Active";

    return (
        <div className="admin-profile-page">

            <div className="admin-profile-heading">
                <span className="admin-profile-label-top">
                    ACCOUNT
                </span>

                <h1>Admin Profile</h1>

                <p>
                    View your administrator account information.
                </p>
            </div>

            <div className="admin-profile-layout">

                <div className="admin-profile-main">

                    <div className="admin-profile-cover"></div>

                    <div className="admin-profile-main-content">

                        <div className="admin-profile-avatar">
                            {adminName.charAt(0).toUpperCase()}
                        </div>

                        <div className="admin-profile-name">
                            <h2>{adminName}</h2>

                            <span className="admin-profile-admin-badge">
                                {adminRole.toUpperCase()}
                            </span>
                        </div>

                    </div>

                    <div className="admin-profile-divider"></div>

                    <div className="admin-profile-details">

                        <h3>Account Information</h3>

                        <div className="admin-detail-item">
                            <div className="admin-detail-content">
                                <span>Email Address</span>
                                <strong>{adminEmail}</strong>
                            </div>
                        </div>

                        <div className="admin-detail-item">
                            <div className="admin-detail-content">
                                <span>Account Role</span>
                                <strong>{adminRole}</strong>
                            </div>
                        </div>

                        <div className="admin-detail-item">
                            <div className="admin-detail-content">
                                <span>Account Status</span>
                                <strong className="admin-active-text">
                                    {adminStatus}
                                </strong>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="admin-profile-side">

                    <div className="admin-side-icon">
                        A
                    </div>

                    <h3>Administrator Access</h3>

                    <p>
                        You have access to the administration
                        modules of the Stella Maris Lost and Found
                        system.
                    </p>

                    <div className="admin-access-list">

                        <div>
                            <span>Claims Management</span>
                            <strong>ACCESS</strong>
                        </div>

                        <div>
                            <span>Item Verification</span>
                            <strong>ACCESS</strong>
                        </div>

                        <div>
                            <span>User Management</span>
                            <strong>ACCESS</strong>
                        </div>

                        <div>
                            <span>Analytics</span>
                            <strong>ACCESS</strong>
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default AdminProfile;
