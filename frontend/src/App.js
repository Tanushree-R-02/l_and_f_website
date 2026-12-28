
import React from "react";

import {
  HashRouter,
  Link,
  BrowserRouter,
  Routes,
  Route,
  useNavigate
} from "react-router-dom";
import { DEMO } from "./config";

import Home from "./components/Home";
import About from "./components/About";
import Contact from "./components/Contact";
import Login from "./components/Login";
import Register from "./components/Register";

import Dashboard from "./components/Dashboard";
import ReportItem from "./components/ReportItem";
import FoundItem from "./components/FoundItem";
import BrowseItems from "./components/BrowseItems";
import ItemDetails from "./components/ItemDetails";
import MyClaims from "./components/MyClaims";
import MyMatches from "./components/MyMatches";
import Profile from "./components/Profile";

import AdminDashboard from "./components/AdminDashboard";
import Analytics from "./components/Analytics";
import ClaimsManagement from "./components/ClaimsManagement";
import ItemVerification from "./components/ItemVerification";
import UserManagement from "./components/UserManagement";
import AdminProfile from "./components/AdminProfile";
import CreateAdmin from "./components/CreateAdmin";
import ResubmitItem from "./components/ResubmitItem";
import "./App.css";


const Router = DEMO ? HashRouter : BrowserRouter;

function UserSidebar() {

  const navigate = useNavigate();

  const logout = () => {

    localStorage.removeItem("user_id");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");
    localStorage.removeItem("admin");

    navigate("/");
  };

  return (
    <div className="sidebar">

      <div className="sidebar-logo">

        <img
          src={process.env.PUBLIC_URL + "/stella-logo.png"}
          alt="Stella Maris College Logo"
        />

        <h2>Stella Maris</h2>

        <p>Lost & Found Connect</p>

      </div>

      <div className="sidebar-menu">

        <Link to="/dashboard">
          Dashboard
        </Link>

        <Link to="/report">
          Report Lost Item
        </Link>

        <Link to="/found">
          Report Found Item
        </Link>

        <Link to="/browse">
          Browse Items
        </Link>

        <Link to="/matches">
          My Matches
        </Link>

        <Link to="/claims">
          My Claims
        </Link>

        <Link to="/profile">
          Profile
        </Link>

        <button onClick={logout}>
          Logout
        </button>

      </div>

    </div>
  );
}


function AdminSidebar() {

  const navigate = useNavigate();

  const logout = () => {

    localStorage.removeItem("user_id");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");
    localStorage.removeItem("admin");

    navigate("/");
  };

  return (
    <div className="sidebar">

      <div className="sidebar-logo">

        <img
          src={process.env.PUBLIC_URL + "/stella-logo.png"}
          alt="Stella Maris College Logo"
        />

        <h2>Stella Maris Lost and Found</h2>

        <p>Admin Panel</p>

      </div>

      <div className="sidebar-menu">

        <Link to="/admin">
          Dashboard
        </Link>

        <Link to="/admin/analytics">
          Analytics
        </Link>

        <Link to="/admin/claims">
          Claims
        </Link>

        <Link to="/admin/item-verification">
          Item Verification
        </Link>

        <Link to="/admin/users">
          Users
        </Link>

        <Link to="/admin/create-admin">
          Create New Admin
        </Link>

        <Link to="/admin/profile">
          Profile
        </Link>

        <button onClick={logout}>
          Logout
        </button>

      </div>

    </div>
  );
}


function UserLayout({ children }) {

  return (
    <div className="app-layout">

      <UserSidebar />

      <main className="main-content">
        {children}
      </main>

    </div>
  );
}


function AdminLayout({ children }) {

  return (
    <div className="app-layout">

      <AdminSidebar />

      <main className="main-content">
        {children}
      </main>

    </div>
  );
}


function App() {

  return (
    <Router>

      <Routes>


        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />



        <Route
          path="/dashboard"
          element={
            <UserLayout>
              <Dashboard />
            </UserLayout>
          }
        />

        <Route
          path="/report"
          element={
            <UserLayout>
              <ReportItem />
            </UserLayout>
          }
        />

        <Route
          path="/found"
          element={
            <UserLayout>
              <FoundItem />
            </UserLayout>
          }
        />

        <Route
          path="/browse"
          element={
            <UserLayout>
              <BrowseItems />
            </UserLayout>
          }
        />

        <Route
          path="/item/:id"
          element={
            <UserLayout>
              <ItemDetails />
            </UserLayout>
          }
        />

        <Route
          path="/claims"
          element={
            <UserLayout>
              <MyClaims />
            </UserLayout>
          }
        />

        <Route
          path="/matches"
          element={
            <UserLayout>
              <MyMatches />
            </UserLayout>
          }
        />
        <Route
          path="/resubmit/:id"
          element={
            <UserLayout>
              <ResubmitItem />
            </UserLayout>
          }
        />

        <Route
          path="/profile"
          element={
            <UserLayout>
              <Profile />
            </UserLayout>
          }
        />



        <Route
          path="/admin"
          element={
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <AdminLayout>
              <Analytics />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/claims"
          element={
            <AdminLayout>
              <ClaimsManagement />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/item-verification"
          element={
            <AdminLayout>
              <ItemVerification />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/users"
          element={
            <AdminLayout>
              <UserManagement />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/create-admin"
          element={
            <AdminLayout>
              <CreateAdmin />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/profile"
          element={
            <AdminLayout>
              <AdminProfile />
            </AdminLayout>
          }
        />

      </Routes>

    </Router>
  );
}


export default App;

