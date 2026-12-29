
import React, { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";

function App() {
    const [loggedIn, setLoggedIn] = useState(false);
    const [showRegister, setShowRegister] = useState(false);
    const [accountNumber, setAccountNumber] = useState("");

    return (
        <div>
            {loggedIn ? (
                <Dashboard
                    accountNumber={accountNumber}
                    onLogout={() => setLoggedIn(false)}
                />
            ) : showRegister ? (
                <Register onBackToLogin={() => setShowRegister(false)} />
            ) : (
                <Login
                    onLogin={(number) => {
                        setAccountNumber(number);
                        setLoggedIn(true);
                    }}
                    onShowRegister={() => setShowRegister(true)}
                />
            )}
        </div>
    );
}

export default App;
