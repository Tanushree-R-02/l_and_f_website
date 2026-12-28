
import React from "react";
import { Link } from "react-router-dom";
import "../App.css";

function About() {

    return (

        <div className="info-page">

            {/* NAVBAR */}

            <nav className="info-navbar">

                <div className="info-brand">

                    <h2>Stella Maris</h2>

                    <span>Lost & Found Connect</span>

                </div>

                <div className="info-links">

                    <Link to="/">
                        Home
                    </Link>

                    <Link to="/about" className="active">
                        About
                    </Link>

                    <Link to="/contact">
                        Contact
                    </Link>

                    <Link
                        to="/login"
                        className="info-login"
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="info-register"
                    >
                        Register
                    </Link>

                </div>

            </nav>


            {/* PAGE HEADER */}

            <section className="info-hero">


                <h2>
                    CONTACT-admin@stellamaris.com
                </h2>

                <p>
                    For more information contact  admin in administrative block.
                </p>
                <br></br>
            </section>


            {/* MAIN CONTENT */}

            <div className="info-container">

                <div className="about-content">

                    <h2>
                        Stella Maris Lost and Found
                    </h2>

                    <p>
                        Stella Maris Lost and Found is a campus
                        platform designed to help students report
                        and find lost items within the college.
                    </p>

                    <p>
                        Students can report lost or found items
                        with details such as item name, category,
                        description and location.
                    </p>

                    <p>
                        The system also allows users to browse
                        reported items and submit claims for items
                        they believe belong to them.
                    </p>

                </div>


                {/* THREE CARDS */}

                <div className="about-grid">

                    <div className="about-card">

                        <div className="about-card-number">
                            01
                        </div>

                        <h2>
                            Report Items
                        </h2>

                        <p>
                            Students can report items they have
                            lost or found on campus with useful
                            details.
                        </p>

                    </div>


                    <div className="about-card">

                        <div className="about-card-number">
                            02
                        </div>

                        <h2>
                            Browse Items
                        </h2>

                        <p>
                            Users can browse reported items and
                            check whether their belongings have
                            been found.
                        </p>

                    </div>


                    <div className="about-card">

                        <div className="about-card-number">
                            03
                        </div>

                        <h2>
                            Submit Claims
                        </h2>

                        <p>
                            Students can submit a claim when they
                            identify an item as belonging to them.
                        </p>

                    </div>

                </div>

                <br></br>

                <br></br>
                <br></br>
                {/* PURPOSE */}

                <div className="about-content purpose-box">

                    <p className="info-label">
                        OUR PURPOSE
                    </p>

                    <h2>
                        Making the process easier
                    </h2>

                    <p>
                        The main purpose of this system is to make
                        the lost and found process easier, organized
                        and convenient for students. It provides a
                        single platform where lost and found
                        information can be shared within the campus
                        community.
                    </p>

                    <Link
                        to="/"
                        className="info-back-button"
                    >
                        ← Back to Home
                    </Link>

                </div>

            </div>


            {/* FOOTER */}



        </div>
    );
}

export default About;
