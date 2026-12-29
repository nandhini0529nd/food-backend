import React, { useState } from "react";
import "./Login.css";
function Login({ onLogin, onShowRegister }) {
    const [account_number, setAccountNumber] = useState("");
    const [password, setPassword] = useState("");

    async function handLogin() {
        try {
            const response = await fetch("http://localhost:5000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    account_number: account_number,
                    password: password
                })
            });

            const data = await response.text();

            alert(data);
            if (response.ok && data === "Login Successful!") {
                onLogin(account_number);
            }
        } catch (error) {
            alert("Backend connection failed!");
        }
    }

    return (
        <div className="login-container">
            <h1>Banking Management System</h1>
            <h2>Login</h2>
            <input
                type="text"
                placeholder="Account Number"
                value={account_number}
                onChange={(e) => setAccountNumber(e.target.value)}
            /><br /><br />
            <input
                type="Password"
                placeholder="PassWord"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            /><br /><br />
            <button onClick={handLogin}>Login</button>
            <p>New Customer?</p>
            <button onClick={onShowRegister}>Create Account</button>


        </div>
    );
}
export default Login;