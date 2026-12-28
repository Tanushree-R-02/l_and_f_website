import React from "react";
import { useNavigate } from "react-router-dom";

function Profile() {

    const navigate = useNavigate();

    const name =
        localStorage.getItem("user_name") ||
        "Student";

    const email =
        localStorage.getItem("user_email") ||
        "-";

    const id =
        localStorage.getItem("user_id") ||
        "-";


    const logout = () => {

        localStorage.removeItem("user_id");
        localStorage.removeItem("user_name");
        localStorage.removeItem("user_email");

        navigate("/");

    };


    return (

        <div className="page">

            <div className="page-header">

                <p className="small-title">
                    ACCOUNT
                </p>

                <h1>My Profile</h1>

                <p>
                    View your account information.
                </p>

            </div>


            <div className="profile-card">

                <div className="profile-avatar">
                    {name.charAt(0).toUpperCase()}
                </div>


                <div className="profile-info">

                    <h2>{name}</h2>

                    <p>{email}</p>

                </div>


                <div className="profile-details">

                    <div>

                        <span>User ID</span>

                        <strong>
                            {id}
                        </strong>

                    </div>


                    <div>

                        <span>Name</span>

                        <strong>
                            {name}
                        </strong>

                    </div>


                    <div>

                        <span>Email</span>

                        <strong>
                            {email}
                        </strong>

                    </div>

                </div>


                <button
                    className="logout-profile"
                    onClick={logout}
                >
                    Logout
                </button>

            </div>

        </div>
    );
}

export default Profile;