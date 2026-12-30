
import React, { useEffect, useState } from "react";
import axios from "axios";

import "../Admin.css";

function UserManagement() {

    const [users, setUsers] = useState([]);

    const [search, setSearch] = useState("");

    const [roleFilter, setRoleFilter] = useState("All");

    const [statusFilter, setStatusFilter] = useState("All");

    const adminId = localStorage.getItem("user_id");


    /* =========================
       DEFAULT ADMIN
    ========================= */

    const defaultAdmin = {
        id: "ADMIN",
        name: "Administrator",
        email: "admin@stellamaris.com",
        role: "admin",
        status: "Active"
    };


    useEffect(() => {
        getUsers();
    }, []);


    /* =========================
       GET USERS
    ========================= */

    const getUsers = async () => {

        try {

            const response = await axios.get(
                "https://l-and-f-website.onrender.com/users.php"
            );

            setUsers(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load users.");

        }
    };


    /* =========================
       CHANGE USER STATUS
    ========================= */

    const changeStatus = async (userId, newStatus) => {

        if (String(userId) === String(adminId)) {

            alert("You cannot block your own admin account.");

            return;
        }


        try {

            const formData = new FormData();

            formData.append("user_id", userId);

            formData.append("status", newStatus);


            const response = await axios.post(
                "https://l-and-f-website.onrender.com/users.php",
                formData
            );


            if (response.data.success) {

                alert(response.data.message);

                getUsers();

            } else {

                alert(response.data.message);

            }

        } catch (error) {

            console.log(error);

            alert("Unable to update user status.");

        }
    };


    /* =========================
       ADD DEFAULT ADMIN
    ========================= */

    const allUsers = [
        defaultAdmin,
        ...users
    ];


    /* =========================
       SUMMARY
    ========================= */

    const totalUsers = allUsers.length;


    const activeUsers = allUsers.filter(
        user =>
            user.status === "Active" &&
            user.role?.toLowerCase() !== "admin"
    ).length;


    const blockedUsers = allUsers.filter(
        user => user.status === "Blocked"
    ).length;


    const admins = allUsers.filter(
        user => user.role?.toLowerCase() === "admin"
    ).length;


    /* =========================
       FILTER USERS
    ========================= */

    const filteredUsers = allUsers.filter(user => {

        const searchText = search.toLowerCase();


        const matchesSearch =
            user.name?.toLowerCase().includes(searchText) ||
            user.email?.toLowerCase().includes(searchText);


        const matchesRole =
            roleFilter === "All" ||
            user.role?.toLowerCase() === roleFilter.toLowerCase();


        const matchesStatus =
            statusFilter === "All" ||
            user.status === statusFilter;


        return (
            matchesSearch &&
            matchesRole &&
            matchesStatus
        );

    });


    return (

        <div className="admin-page">

            <h1>User Management</h1>

            <p className="admin-page-subtitle">
                Manage registered users and their account status.
            </p>


            {/* =========================
                SUMMARY CARDS
            ========================= */}

            <div className="admin-summary-grid">

                <div className="admin-summary-card">

                    <h3>Total Users</h3>

                    <p>{totalUsers}</p>

                </div>


                <div className="admin-summary-card">

                    <h3>Active Users</h3>

                    <p>{activeUsers}</p>

                </div>


                <div className="admin-summary-card">

                    <h3>Blocked Users</h3>

                    <p>{blockedUsers}</p>

                </div>


                <div className="admin-summary-card">

                    <h3>Admins</h3>

                    <p>{admins}</p>

                </div>

            </div>


            {/* =========================
                FILTERS
            ========================= */}

            <div className="admin-filter-box">

                <input
                    type="text"
                    placeholder="Search by name or email"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />


                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                >

                    <option value="All">
                        All Roles
                    </option>

                    <option value="user">
                        User
                    </option>

                    <option value="admin">
                        Admin
                    </option>

                </select>


                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >

                    <option value="All">
                        All Status
                    </option>

                    <option value="Active">
                        Active
                    </option>

                    <option value="Blocked">
                        Blocked
                    </option>

                </select>

            </div>


            {/* =========================
                USERS TABLE
            ========================= */}

            <div className="admin-table-container">

                <table className="admin-table">

                    <thead>

                        <tr>

                            <th>ID</th>

                            <th>Name</th>

                            <th>Email</th>

                            <th>Role</th>

                            <th>Status</th>

                            <th>Action</th>

                        </tr>

                    </thead>


                    <tbody>

                        {filteredUsers.length === 0 ? (

                            <tr>

                                <td colSpan="6">
                                    No users found.
                                </td>

                            </tr>

                        ) : (

                            filteredUsers.map(user => (

                                <tr key={user.id}>

                                    <td>
                                        {user.id}
                                    </td>


                                    <td>
                                        {user.name}
                                    </td>


                                    <td>
                                        {user.email}
                                    </td>


                                    <td>

                                        <span className="role-badge">

                                            {user.role}

                                        </span>

                                    </td>


                                    <td>

                                        <span
                                            className={
                                                user.status === "Blocked"
                                                    ? "status rejected"
                                                    : "status approved"
                                            }
                                        >

                                            {user.status}

                                        </span>

                                    </td>


                                    <td>

                                        {user.role?.toLowerCase() === "admin" ? (

                                            <span className="protected-text">
                                                Protected
                                            </span>

                                        ) : user.status === "Blocked" ? (

                                            <button
                                                className="admin-action-btn verify-btn"
                                                onClick={() =>
                                                    changeStatus(
                                                        user.id,
                                                        "Active"
                                                    )
                                                }
                                            >
                                                Unblock
                                            </button>

                                        ) : (

                                            <button
                                                className="admin-action-btn reject-btn"
                                                onClick={() =>
                                                    changeStatus(
                                                        user.id,
                                                        "Blocked"
                                                    )
                                                }
                                            >
                                                Block
                                            </button>

                                        )}

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );
}

export default UserManagement;

