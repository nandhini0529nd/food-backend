
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");
require("dotenv").config();
const fs = require("fs");
const path = require("path");


const app = express();

app.use(cors());
app.use(express.json());
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        ca: fs.readFileSync(path.join(__dirname, "ca.pem"))
    }
});
db.connect((err) => {
    if (err) {
        console.log("MySQL connection failed:", err.message);
        return;
    }

    console.log("MySQL connected successfully!");
});

app.post("/register", async (req, res) => {
    const { name, email, phone, password, account_number } = req.body;

    if (!name || !email || !phone || !password || !account_number) {
        return res.status(400).send("Please enter all details!");
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `INSERT INTO customers
        (name, email, phone, password, account_number)
        VALUES (?, ?, ?, ?, ?)`;

        db.query(
            sql,
            [name, email, phone, hashedPassword, account_number],
            (err, result) => {
                if (err) {
                    return res.status(500).send(err.message);
                }

                res.send("Customer Registered Successfully!");
            }
        );
    } catch (error) {
        res.status(500).send("Password hashing failed!");
    }
});
app.post("/login", async (req, res) => {
    const { account_number, password } = req.body;

    const sql = "SELECT * FROM customers WHERE account_number = ?";

    db.query(sql, [account_number], async (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.length === 0) {
            return res.status(401).send("Invalid Account Number or Password!");
        }

        try {
            const isMatch = await bcrypt.compare(
                password,
                result[0].password
            );

            if (isMatch) {
                res.send("Login Successful!");
            } else {
                res.status(401).send("Invalid Account Number or Password!");
            }
        } catch (error) {
            res.status(500).send("Login failed!");
        }
    });
});
app.get("/transactions/:account_number", (req, res) => {
    const account_number = req.params.account_number;

    const sql = `SELECT * FROM transactions
                 WHERE account_number = ?
                 ORDER BY transaction_date DESC`;

    db.query(sql, [account_number], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json(result);
    });
});

app.get("/balance/:account_number", (req, res) => {
    const account_number = req.params.account_number;

    const sql = "SELECT name, email, phone, account_number, balance FROM customers WHERE account_number = ?";


    db.query(sql, [account_number], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.length > 0) {
            res.json(result[0]);
        } else {
            res.send("Account not found!");
        }
    });
});
app.post("/withdraw", (req, res) => {
    const { account_number, amount } = req.body;

    if (!account_number || !Number.isFinite(amount) || amount <= 0) {
        return res.status(400).send("Enter a valid account number and amount!");
    }

    const sql = `UPDATE customers
                 SET balance = balance - ?
                 WHERE account_number = ? AND balance >= ?`;

    db.query(sql, [amount, account_number, amount], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.send("Account not found or Insufficient Balance!");
        }

        const insertSql = `INSERT INTO transactions
        (account_number, transaction_type, amount)
        VALUES (?, ?, ?)`;

        db.query(insertSql, [account_number, "Withdraw", amount], (err) => {
            if (err) {
                return res.status(500).send(err.message);
            }

            res.send("Money Withdrawn Successfully!");
        });
    });
});
app.post("/transfer", (req, res) => {
    const { from_account, to_account, amount } = req.body;

    if (
        !from_account ||
        !to_account ||
        from_account === to_account ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return res.status(400).send("Enter valid transfer details!");
    }

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        const withdrawSql = `
            UPDATE customers
            SET balance = balance - ?
            WHERE account_number = ? AND balance >= ?
        `;

        db.query(withdrawSql, [amount, from_account, amount], (err, result) => {
            if (err || result.affectedRows === 0) {
                return db.rollback(() => {
                    res.status(400).send("Sender account not found or insufficient balance!");
                });
            }

            const depositSql = `
                UPDATE customers
                SET balance = balance + ?
                WHERE account_number = ?
            `;

            db.query(depositSql, [amount, to_account], (err, result) => {
                if (err || result.affectedRows === 0) {
                    return db.rollback(() => {
                        res.status(400).send("Receiver account not found!");
                    });
                }

                const transactionSql = `
                    INSERT INTO transactions
                    (account_number, transaction_type, amount)
                    VALUES (?, ?, ?), (?, ?, ?)
                `;

                db.query(
                    transactionSql,
                    [
                        from_account, "Transfer Sent", amount,
                        to_account, "Transfer Received", amount
                    ],
                    (err) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).send(err.message);
                            });
                        }

                        db.commit((err) => {
                            if (err) {
                                return db.rollback(() => {
                                    res.status(500).send(err.message);
                                });
                            }

                            res.send("Money Transferred Successfully!");
                        });
                    }
                );
            });
        });
    });
});
app.post("/deposit", (req, res) => {
    const { account_number, amount } = req.body;

    if (!account_number || !Number.isFinite(amount) || amount <= 0) {
        return res.status(400).send("Enter a valid account number and amount!");
    }

    const sql = `UPDATE customers
                 SET balance = balance + ?
                 WHERE account_number = ?`;

    db.query(sql, [amount, account_number], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.send("Account not found!");
        }

        const insertSql = `INSERT INTO transactions
        (account_number, transaction_type, amount)
        VALUES (?, ?, ?)`;

        db.query(insertSql, [account_number, "Deposit", amount], (err) => {
            if (err) {
                return res.status(500).send(err.message);
            }

            res.send("Money Deposited Successfully!");
        });
    });
});
app.put("/update-phone", (req, res) => {
    const { account_number, phone } = req.body;

    if (!account_number || !phone) {
        return res.status(400).send("Please enter phone number!");
    }

    const sql = "UPDATE customers SET phone = ? WHERE account_number = ?";

    db.query(sql, [phone, account_number], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Account not found!");
        }

        res.send("Phone Number Updated Successfully!");
    });
});
app.put("/update-profile", (req, res) => {
    const { account_number, name, email } = req.body;

    if (!account_number || !name || !email) {
        return res.status(400).send("Please enter name and email!");
    }

    const sql = `
        UPDATE customers
        SET name = ?, email = ?
        WHERE account_number = ?
    `;

    db.query(sql, [name, email, account_number], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Account not found!");
        }

        res.send("Profile Updated Successfully!");
    });
});
app.put("/change-password", async (req, res) => {
    const { account_number, old_password, new_password } = req.body;

    if (!account_number || !old_password || !new_password) {
        return res.status(400).send("Please enter all details!");
    }

    const sql = "SELECT password FROM customers WHERE account_number = ?";

    db.query(sql, [account_number], async (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.length === 0) {
            return res.status(404).send("Account not found!");
        }

        try {
            const isMatch = await bcrypt.compare(
                old_password,
                result[0].password
            );

            if (!isMatch) {
                return res.status(400).send("Incorrect old password!");
            }

            const hashedPassword = await bcrypt.hash(new_password, 10);

            const updateSql = "UPDATE customers SET password = ? WHERE account_number = ?";

            db.query(updateSql, [hashedPassword, account_number], (err) => {
                if (err) {
                    return res.status(500).send(err.message);
                }

                res.send("Password Changed Successfully!");
            });
        } catch (error) {
            res.status(500).send("Password change failed!");
        }
    });
});
app.get("/", (req, res) => {
    res.send("Banking Management Backend is Running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});