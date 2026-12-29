
import React, { useState } from "react";
import "./Register.css";

function Register({ onBackToLogin }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [account_number, setAccountNumber] = useState("");

    async function handleRegister() {
        try {
            const response = await fetch("http://localhost:5000/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    phone,
                    password,
                    account_number
                })
            });

            const data = await response.text();
            alert(data);

        } catch (error) {
            alert("Backend connection failed!");
        }
    }

    return (
        <div className="register-container">
            <h1>Banking Management System</h1>
            <h2>Register</h2>

            <input
                type="text"
                placeholder="Enter Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <input
                type="email"
                placeholder="Enter Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

            <input
                type="text"
                placeholder="Enter Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
            />

            <input
                type="text"
                placeholder="Enter Account Number"
                value={account_number}
                onChange={(e) => setAccountNumber(e.target.value)}
            />

            <input
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <button onClick={handleRegister}>Register</button>
            <br /><br />
            <button onClick={onBackToLogin}>Back to Login</button>
        </div>
    );
}

export default Register;
