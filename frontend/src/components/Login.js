import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loginType, setLoginType] = useState("user");

    const navigate = useNavigate();

    const loginUser = async (e) => {

        e.preventDefault();

        const formData = new URLSearchParams();

        formData.append("email", email);
        formData.append("password", password);
        formData.append("login_type", loginType);

        try {

            const response = await axios.post(
                "https://l-and-f-website.onrender.com/login.php",
                formData
            );

            if (response.data.success) {

                if (response.data.type === "admin") {

                    localStorage.setItem("admin", "true");

                    // Store admin account information
                    localStorage.setItem(
                        "admin_name",
                        response.data.name
                    );

                    localStorage.setItem(
                        "admin_email",
                        response.data.email
                    );

                    localStorage.setItem(
                        "admin_role",
                        "Administrator"
                    );

                    localStorage.setItem(
                        "admin_status",
                        response.data.status || "Active"
                    );

                    alert("Admin login successful");

                    navigate("/admin");

                } else {

                    localStorage.setItem(
                        "user_id",
                        response.data.id
                    );

                    localStorage.setItem(
                        "user_name",
                        response.data.name
                    );

                    localStorage.setItem(
                        "user_email",
                        response.data.email
                    );

                    localStorage.removeItem("admin");

                    alert("Login successful");

                    navigate("/dashboard");
                }

            } else {

                alert(
                    response.data.message ||
                    "Invalid email or password"
                );
            }

        } catch (error) {

            console.log(error);
            alert("Login failed");

        }
    };


    return (

        <div className="auth-page">

            <div className="auth-box">

                <div className="auth-left">

                    <h1>Stella Maris</h1>

                    <h2>
                        Lost & Found
                        <br />
                        Connect
                    </h2>

                    <p>
                        A simple way to report, find and
                        reconnect lost belongings on campus.
                    </p>

                    <Link to="/">
                        ← Back to Home
                    </Link>

                </div>


                <div className="auth-right">

                    <h2>Welcome Back</h2>

                    <p className="auth-subtitle">
                        Sign in to your account
                    </p>


                    <div className="login-type">

                        <button
                            type="button"
                            className={
                                loginType === "user"
                                    ? "active"
                                    : ""
                            }
                            onClick={() => setLoginType("user")}
                        >
                            Student Login
                        </button>

                        <button
                            type="button"
                            className={
                                loginType === "admin"
                                    ? "active"
                                    : ""
                            }
                            onClick={() => setLoginType("admin")}
                        >
                            Admin Login
                        </button>

                    </div>


                    <form onSubmit={loginUser}>

                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />


                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                        />


                        <button
                            type="submit"
                            className="auth-submit"
                        >
                            Login
                        </button>

                    </form>


                    {loginType === "user" && (

                        <p className="auth-bottom">

                            New student?

                            <Link to="/register">
                                Create an account
                            </Link>

                        </p>

                    )}

                </div>

            </div>

        </div>
    );
}

export default Login;
