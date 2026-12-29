import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import "./Dashboard.css";
import Sidebar from "./Sidebar";

function Dashboard({ accountNumber, onLogout }) {
    const [amount, setAmount] = useState("");
    const [showBalance, setShowBalance] = useState(true);
    const [account, setAccount] = useState("");
    const [message, setMessage] = useState("");
    const [notification, setNotification] = useState("");
    const [phone, setPhone] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState("");
    const [withdrawAmount, setWithdrawAmount] = useState("");
    const [toAccount, setToAccount] = useState("");
    const [transferAmount, setTransferAmount] = useState("");
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedType, setSelectedType] = useState("");
    const [minAmount, setMinAmount] = useState("");
    const [maxAmount, setMaxAmount] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [sortOrder, setSortOrder] = useState("latest");
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const itemsPerPage = 5;
    const filteredTransactions = transactions.filter((item) => {
        const matchesSearch = item.transaction_type
            .toLowerCase()
            .includes(search.toLowerCase());

        const transactionDate = new Date(item.transaction_date)
            .toLocaleDateString("en-CA");

        const matchesDate = selectedDate === "" ||
            transactionDate === selectedDate;
        const matchesType =
            selectedType === "" ||
            item.transaction_type === selectedType;
        const matchesMinAmount =
            minAmount === "" || Number(item.amount) >= Number(minAmount);

        const matchesMaxAmount =
            maxAmount === "" || Number(item.amount) <= Number(maxAmount);

        return matchesSearch && matchesDate && matchesType &&
            matchesMinAmount && matchesMaxAmount;
    });
    const sortedTransactions = [...filteredTransactions].sort((a, b) => {
        if (sortOrder === "low") {
            return Number(a.amount) - Number(b.amount);
        }

        if (sortOrder === "high") {
            return Number(b.amount) - Number(a.amount);
        }

        return new Date(b.transaction_date) - new Date(a.transaction_date);
    });
    const totalAmount = filteredTransactions.reduce(
        (total, item) => total + Number(item.amount),
        0
    );
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage);

    const currentTransactions = sortedTransactions.slice(
        indexOfFirstItem,
        indexOfLastItem
    );
    const totalDeposit = filteredTransactions
        .filter((item) => item.transaction_type === "Deposit")
        .reduce((total, item) => total + Number(item.amount), 0);
    const totalWithdraw = filteredTransactions
        .filter((item) => item.transaction_type === "Withdraw")
        .reduce((total, item) => total + Number(item.amount), 0);
    const totalTransfer = filteredTransactions
        .filter((item) => item.transaction_type === "Transfer Sent")
        .reduce((total, item) => total + Number(item.amount), 0);
    const totalReceived = filteredTransactions
        .filter((item) => item.transaction_type === "Transfer Received")
        .reduce((total, item) => total + Number(item.amount), 0);
    const showNotification = (text) => {
        setNotification(text);

        setTimeout(() => {
            setNotification("");
        }, 3000);
    };
    const updateProfile = async () => {
        if (!name || !email) {
            setMessage("Please enter name and email!");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/update-profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    account_number: accountNumber,
                    name: name,
                    email: email
                })
            });

            const data = await response.text();
            setMessage(data);

            if (response.ok) {
                showNotification("Profile Updated Successfully!");
                const balanceResponse = await fetch(
                    `http://localhost:5000/balance/${accountNumber}`
                );
                const balanceData = await balanceResponse.json();
                setAccount(balanceData);
                setName("");
                setEmail("");
            }
        } catch (error) {
            setMessage("Backend connection failed!");
        }
    };
    const changePassword = async () => {
        if (!oldPassword || !newPassword) {
            setMessage("Please enter both passwords!");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/change-password", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    account_number: accountNumber,
                    old_password: oldPassword,
                    new_password: newPassword
                })
            });

            const data = await response.text();
            setMessage(data);

            if (response.ok) {
                showNotification("Password Changed Successfully!");
                setOldPassword("");
                setNewPassword("");
            }
        } catch (error) {
            setMessage("Backend connection failed!");
        }
    };
    const updatePhone = async () => {
        if (!phone) {
            setMessage("Please enter phone number!");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/update-phone", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    account_number: accountNumber,
                    phone: phone
                })
            });

            const data = await response.text();
            setMessage(data);

            if (response.ok) {

                showNotification("Phone Number Updated Successfully!");

                const balanceResponse = await fetch(
                    `http://localhost:5000/balance/${accountNumber}`
                );
                const balanceData = await balanceResponse.json();
                setAccount(balanceData);
                setPhone("");
            }
        } catch (error) {
            setMessage("Backend connection failed!");
        }
    };
    async function handleDeposit() {
        if (!amount || Number(amount) <= 0) {
            setMessage("Please enter a valid amount!");

            return;
        }
        try {
            const response = await fetch("http://localhost:5000/deposit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    account_number: accountNumber,
                    amount: Number(amount)
                })
            });

            const data = await response.text();
            setMessage(data);

            if (response.ok && data === "Money Deposited Successfully!") {
                showNotification("Money Deposited Successfully!");
                const balanceResponse = await fetch(
                    `http://localhost:5000/balance/${accountNumber}`
                );
                const balanceData = await balanceResponse.json();
                setAccount(balanceData);
                loadTransactions();
                setAmount("");
            }
        } catch (error) {
            setMessage("Backend connection failed!");
        }
    }
    async function handleWithdraw() {
        if (!withdrawAmount || Number(withdrawAmount) <= 0) {
            setMessage("Please enter a valid withdraw amount!");
            return;
        }
        try {
            const response = await fetch("http://localhost:5000/withdraw", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    account_number: accountNumber,
                    amount: Number(withdrawAmount)
                })
            });

            const data = await response.text();
            setMessage(data);

            if (response.ok && data === "Money Withdrawn Successfully!") {
                showNotification("Money Withdrawn Successfully!");
                const balanceResponse = await fetch(
                    `http://localhost:5000/balance/${accountNumber}`
                );

                const balanceData = await balanceResponse.json();
                setAccount(balanceData);
                loadTransactions();
                setWithdrawAmount("");
            }
        } catch (error) {
            setMessage("Backend connection failed!");
        }
    }
    async function handleTransfer() {
        if (!toAccount || !transferAmount || Number(transferAmount) <= 0) {
            setMessage("Please enter valid receiver account and amount!");
            return;
        }

        if (toAccount === accountNumber) {
            setMessage("You cannot transfer money to your own account!");
            return;
        }
        try {
            const response = await fetch("http://localhost:5000/transfer", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    from_account: accountNumber,
                    to_account: toAccount,
                    amount: Number(transferAmount)
                })
            });

            const data = await response.text();
            setMessage(data);

            if (response.ok && data === "Money Transferred Successfully!") {
                showNotification("Money Transferred Successfully!");
                const balanceResponse = await fetch(
                    `http://localhost:5000/balance/${accountNumber}`
                );

                const balanceData = await balanceResponse.json();
                setAccount(balanceData);

                loadTransactions();
                setToAccount("");
                setTransferAmount("");
            }
        } catch (error) {
            setMessage("Backend connection failed!");
        }
    }
    async function loadTransactions() {
        try {
            const response = await fetch(
                `http://localhost:5000/transactions/${accountNumber}`
            );

            const data = await response.json();
            setTransactions(data);
            console.log(data);
        } catch (error) {
            console.log("Transaction loading failed!");
        }
    }
    const downloadTransactions = () => {
        const csvData = [
            ["Type", "Amount", "Date"],
            ...filteredTransactions.map((item) => [
                item.transaction_type,
                item.amount,
                item.transaction_date
            ])
        ];

        const csvContent = csvData
            .map((row) => row.join(","))
            .join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv"
        });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "transactions.csv";
        link.click();

        window.URL.revokeObjectURL(url);
    };
    const downloadPDF = () => {
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("Bank Statement", 20, 20);

        doc.setFontSize(12);
        doc.text(`Account Number: ${accountNumber}`, 20, 35);

        let y = 50;

        filteredTransactions.forEach((item) => {
            doc.text(
                `${item.transaction_type} - Rs.${item.amount} - ${new Date(item.transaction_date).toLocaleDateString()}`,
                20,
                y
            );

            y += 10;

            if (y > 270) {
                doc.addPage();
                y = 20;
            }
        });

        doc.save("Bank-Statement.pdf");
    };

    const downloadReceipt = () => {
        if (!selectedTransaction) {
            alert("Please select a transaction!");
            return;
        }

        const doc = new jsPDF();

        doc.setFillColor(30, 58, 138);
        doc.rect(0, 0, 210, 35, "F");

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.text("NANDHU BANK", 20, 20);

        doc.setFontSize(12);
        doc.text("Transaction Receipt", 20, 28);

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(14);
        doc.text("Transaction Details", 20, 50);

        doc.setDrawColor(200, 200, 200);
        doc.line(20, 55, 190, 55);

        doc.setFontSize(12);
        doc.text(`Transaction ID: ${selectedTransaction.id}`, 20, 70);
        doc.text(`Account Number: ${selectedTransaction.account_number}`, 20, 85);
        doc.text(`Transaction Type: ${selectedTransaction.transaction_type}`, 20, 100);
        doc.text(`Amount: Rs. ${selectedTransaction.amount}`, 20, 115);
        doc.text(
            `Date: ${new Date(selectedTransaction.transaction_date).toLocaleString()}`,
            20,
            130
        );

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text("Thank you for banking with us!", 20, 160);
        doc.text("This is a project demo receipt.", 20, 170);

        doc.save("Bank-Transaction-Receipt.pdf");
    };


    useEffect(() => {
        setCurrentPage(1);
    }, [search, selectedDate, selectedType, minAmount, maxAmount, sortOrder]);
    useEffect(() => {
        fetch(`http://localhost:5000/balance/${accountNumber}`)
            .then((response) => response.json())
            .then((data) => setAccount(data))
            .catch((error) => console.log(error));

        loadTransactions();
    }, [accountNumber]);
    return (
        <div className="dashboard-layout">
            <Sidebar onLogout={onLogout} />

            <div className="dashboard">
                <h1>Welcome to Banking Management System 🏦</h1>
                <p>Manage your bank account easily and securely.</p>
                <p>
                    📅 Today: {new Date().toLocaleDateString()}
                </p>

                <p>
                    🕒 Time: {new Date().toLocaleTimeString()}
                </p>

                {notification && (
                    <div className="notification">
                        ✅ {notification}
                    </div>
                )}
                <button className="logout-btn" onClick={onLogout}>
                    Logout
                </button>

                {account && (
                    <div className="account-card" id="profile">
                        <h2>Welcome {account.name} 👋</h2>
                        <p>Account Number: {account.account_number}</p>
                        <p>Email: {account.email}</p>
                        <p>Phone: {account.phone}</p>
                        <input
                            type="text"
                            placeholder="Enter new name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />

                        <input
                            type="email"
                            placeholder="Enter new email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        <button onClick={updateProfile}>
                            Update Profile
                        </button>
                        <input
                            type="tel"
                            placeholder="Enter phone number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                        <button onClick={updatePhone}>
                            Update Phone
                        </button>
                        <h2>Change Password</h2>

                        <input
                            type="password"
                            placeholder="Enter Old Password"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                        />

                        <input
                            type="password"
                            placeholder="Enter New Password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />

                        <button onClick={changePassword}>
                            Change Password
                        </button>
                        <div className="balance-card">
                            <h3>💰 Available Balance</h3>

                            <h1>
                                {showBalance
                                    ? `₹${Number(account.balance).toFixed(2)}`
                                    : "₹ ••••••"}
                            </h1>

                            <button onClick={() => setShowBalance(!showBalance)}>
                                {showBalance ? "🙈 Hide Balance" : "👁️ Show Balance"}
                            </button>

                            <button onClick={async () => {
                                try {
                                    const response = await fetch(
                                        `http://localhost:5000/balance/${accountNumber}`
                                    );

                                    const data = await response.json();
                                    setAccount(data);
                                } catch (error) {
                                    setMessage("Balance refresh failed!");
                                }
                            }}>
                                🔄 Refresh Balance
                            </button>

                            <p>Your Current Account Balance</p>
                        </div>
                        <h2>Transaction Summary</h2>

                        <div className="summary-cards">
                            <div className="summary-card deposit-card">
                                <h3>Total Deposit</h3>
                                <h2>₹{totalDeposit}</h2>
                            </div>

                            <div className="summary-card withdraw-card">
                                <h3>Total Withdraw</h3>
                                <h2>₹{totalWithdraw}</h2>
                            </div>

                            <div className="summary-card transfer-card">
                                <h3>Total Transfer</h3>
                                <h2>₹{totalTransfer}</h2>
                            </div>
                            <div className="summary-card received-card">
                                <h3>Total Transfer Received</h3>
                                <h2>₹{totalReceived}</h2>
                            </div>
                        </div>


                        <h2 id="deposit">Deposit Money</h2>
                        <input
                            type="number"
                            placeholder="Enter Amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />

                        <button className="deposit-btn" onClick={handleDeposit}>Deposit</button>
                        <h2 id="withdraw">Withdraw Money</h2>

                        <input
                            type="number"
                            placeholder="Enter Withdraw Amount"
                            value={withdrawAmount}
                            onChange={(e) => setWithdrawAmount(e.target.value)}
                        />

                        <button className="withdraw-btn" onClick={handleWithdraw}>Withdraw</button>
                        <h2 id="transfer">Transfer Money</h2>

                        <input
                            type="text"
                            placeholder="Enter Receiver Account Number"
                            value={toAccount}
                            onChange={(e) => setToAccount(e.target.value)}
                        />

                        <input
                            type="number"
                            placeholder="Enter Transfer Amount"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                        />

                        <button onClick={handleTransfer}>Transfer</button>

                        <p>{message}</p>
                        <h2 id="transactions">Transaction History</h2>
                        <p>Total Transactions: {transactions.length}</p>
                        <p>Total Transaction Amount: ₹{totalAmount}</p>
                        <input
                            type="text"
                            placeholder="Search Transaction..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <input
                            type="number"
                            placeholder="Minimum Amount"
                            value={minAmount}
                            onChange={(e) => setMinAmount(e.target.value)}
                        />

                        <input
                            type="number"
                            placeholder="Maximum Amount"
                            value={maxAmount}
                            onChange={(e) => setMaxAmount(e.target.value)}
                        />
                        <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            <option value="">All Transactions</option>
                            <option value="Deposit">Deposit</option>
                            <option value="Withdraw">Withdraw</option>
                            <option value="Transfer Sent">Transfer Sent</option>
                            <option value="Transfer Received">Transfer Received</option>
                        </select>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                        >
                            <option value="latest">Latest First</option>
                            <option value="low">Amount: Low to High</option>
                            <option value="high">Amount: High to Low</option>
                        </select>
                        <button onClick={() => setSelectedDate("")}>
                            Clear Date
                        </button>
                        <button onClick={() => setSelectedType("")}>
                            Clear Type
                        </button>
                        <button onClick={() => {
                            setSearch("");
                            setMinAmount("");
                            setMaxAmount("");
                            setSelectedDate("");
                            setSelectedType("");
                            setSortOrder("latest");
                        }}>
                            Clear All Filters
                        </button>
                        <button onClick={loadTransactions}>
                            Refresh Transactions
                        </button>
                        <button onClick={downloadTransactions}>
                            Download Transactions
                        </button>
                        <button onClick={downloadPDF}>
                            Download Bank Statement PDF
                        </button>

                        {filteredTransactions.length > 0 ? (
                            <>
                                <table className="transaction-table">
                                    <thead>
                                        <tr>
                                            <th>Transaction ID</th>
                                            <th>Type</th>
                                            <th>Amount</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentTransactions.map((item) => (
                                            <tr
                                                key={item.id}
                                                onClick={() => setSelectedTransaction(item)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <td>{item.id}</td>

                                                <td>
                                                    <span className={`transaction-type ${item.transaction_type
                                                        .toLowerCase()
                                                        .replaceAll(" ", "-")}`}>
                                                        {item.transaction_type}
                                                    </span>
                                                </td>
                                                <td>
                                                    ₹{Number(item.amount).toFixed(2)}
                                                </td>

                                                <td>
                                                    {new Date(item.transaction_date).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {selectedTransaction && (
                                    <div className="transaction-details">
                                        <h3>Transaction Details</h3>

                                        <p>Transaction ID: {selectedTransaction.id}</p>
                                        <p>
                                            Account Number: {selectedTransaction.account_number}
                                        </p>

                                        <p>Type: {selectedTransaction.transaction_type}</p>



                                        <p>
                                            Date: {new Date(
                                                selectedTransaction.transaction_date
                                            ).toLocaleString()}
                                        </p>
                                        <button onClick={() => window.print()}>
                                            Print Transaction
                                        </button>
                                        <button onClick={downloadReceipt}>
                                            Download Receipt PDF
                                        </button>

                                        <button onClick={() => setSelectedTransaction(null)}>
                                            Close
                                        </button>
                                    </div>
                                )}

                                <div className="pagination">

                                    <button
                                        onClick={() => setCurrentPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </button>

                                    <span>Page {currentPage} of {totalPages}</span>

                                    <button
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </button>
                                </div>
                            </>
                        ) : (
                            <p>No transactions found</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;