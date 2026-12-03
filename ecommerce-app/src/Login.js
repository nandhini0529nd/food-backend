
import React, { useState } from "react";
import "./Login.css";
import Home from "./Home";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Login function
  function handleLogin(e) {
    e.preventDefault();

    if (username === "" || password === "") {
      alert("Please enter all details");
    } else {
      setIsLoggedIn(true);
    }
  }

  // Show Home page
  if (isLoggedIn) {
    return <Home />;
  }

  // Login page
  return (
    <div className="login">
      <h1>Welcome Back 🛍️</h1>

      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
