
import React, { useState } from "react";
import "./Dashboard.css";

function Dashboard() {
    const [search, setSearch] = useState("");
    const [darkMode, setDarkMode] = useState(false);
    const [dateSearch, setDateSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [customer, setCustomer] = useState("");
    const [orderProduct, setOrderProduct] = useState("");
    const [users, setUsers] = useState(120);
    const [newUser, setNewUser] = useState("");
    const [products, setProducts] = useState(50);
    const [newProduct, setNewProduct] = useState("");
    const [userSearch, setUserSearch] = useState("");
    const [userList, setUserList] = useState([]);
    const [productList, setProductList] = useState([]);
    const [newPrice, setNewPrice] = useState("");
    const [newStock, setNewStock] = useState("");
    const [productSearch, setProductSearch] = useState("");

    const [orders, setOrders] = useState([
        {
            id: 101,
            customer: "Deva",
            product: "Laptop",
            status: "Complete",
            date: "15/12/2026"
        },
        {
            id: 102,
            customer: "Nandhini",
            product: "Mobile",
            status: "Pending",
            date: "15/12/2026"
        },
        {
            id: 103,
            customer: "Dhinakaran",
            product: "Headphone",
            status: "Complete",
            date: "15/12/2026"
        },
        {
            id: 104,
            customer: "priya",
            product: "chager",
            status: "Complete",
            date: "15/12/2026"
        }
    ]);

    const addOrder = () => {
        if (customer.trim() === "" || orderProduct.trim() === "") {
            alert("Please enter customer name and product name");
            return;
        }
        setOrders([...orders, {
            id: Math.max(100, ...orders.map((order) => order.id)) + 1,
            customer: customer,
            product: orderProduct,
            status: "Pending",
            date: new Date().toLocaleDateString()
        }]);
        setCustomer("");
        setOrderProduct("");
    };

    const addUser = () => {
        if (newUser.trim() === "") {
            alert("Please enter user name");
            return;
        }

        setUsers(users + 1);
        setUserList([...userList, newUser]);
        setNewUser("");
        alert("User added successfully");
    };
    const deleteUser = (index) => {
        const updatedUsers = userList.filter(
            (user, i) => i !== index
        );

        setUserList(updatedUsers);
        setUsers(users - 1);
    };
    const editUser = (index) => {
        const updatedName = prompt("Enter new user name:");

        if (updatedName && updatedName.trim() !== "") {
            const updatedUsers = [...userList];
            updatedUsers[index] = updatedName;
            setUserList(updatedUsers);
        }
    };
    const addProduct = () => {
        if (newProduct.trim() === "" ||
            newPrice.trim() === "" ||
            newStock.trim() === "" ||
            Number(newPrice) <= 0 ||
            Number(newStock) < 0
        ) {
            alert("Please enter vaild product details");
            return;
        }

        setProducts(products + 1);

        setProductList([
            ...productList,
            {
                name: newProduct,
                price: Number(newPrice),
                stock: Number(newStock)
            }
        ]);

        setNewProduct("");
        setNewPrice("");
        setNewStock("");

        alert("Product added successfully");
    };
    const deleteProduct = (index) => {
        const updatedProducts = productList.filter(
            (item, i) => i !== index
        );
        setProductList(updatedProducts);
        setProducts(products - 1);
    };
    const editProduct = (index) => {
        const updatedName = prompt("Enter new product name:");
        const updatedPrice = prompt("Enter new product price:");
        const updatedStock = prompt("Enter new product stock:");

        if (
            updatedName && updatedName.trim() !== "" &&
            updatedPrice && Number(updatedPrice) > 0 &&
            updatedStock !== null &&
            updatedStock.trim() !== "" &&
            Number(updatedStock) >= 0
        ) {
            const updatedProducts = [...productList];

            updatedProducts[index] = {
                name: updatedName,
                price: Number(updatedPrice),
                stock: Number(updatedStock)
            };

            setProductList(updatedProducts);
        }
    };

    const editOrder = (id) => {
        const newCustomer = prompt("Enter customer name:");
        const newProduct = prompt("Enter product name:");

        if (newCustomer && newProduct) {
            setOrders(orders.map((order) =>
                order.id === id
                    ? { ...order, customer: newCustomer, product: newProduct }
                    : order
            ));
        }
    };

    const deleteOrder = (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this order?");

        if (confirmDelete) {
            setOrders(orders.filter((order) => order.id !== id));
        }
    };
    const clearFilters = () => {
        setSearch("");
        setDateSearch("");
        setStatusFilter("All");
    };

    const updateStatus = (id) => {
        setOrders(
            orders.map((order) =>
                order.id === id
                    ? {
                        ...order,
                        status: order.status === "Complete" ? "Pending" : "Complete"
                    }
                    : order
            )
        );
    };
    const exportOrders = () => {
        const csv = [
            ["Order ID", "Customer", "Product", "Status", "Date"],
            ...orders.map((order) => [
                order.id,
                order.customer,
                order.product,
                order.status,
                order.date || "Not Available"
            ])
        ].map((row) => row.join(",")).join("\n");

        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "orders.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    const totalRevenue = productList.reduce(
        (total, item) => total + item.price,
        25000
    );
    const filteredProducts = productList.filter((item) =>
        item.name.toLowerCase().includes(productSearch.toLowerCase())
    );
    const filteredUsers = userList.filter((user) =>
        user.toLowerCase().includes(userSearch.toLowerCase())
    );
    const filteredOrders = orders.filter((order) =>
        (
            order.customer.toLowerCase().includes(search.toLowerCase()) ||
            order.product.toLowerCase().includes(search.toLowerCase()) ||
            order.status.toLowerCase().includes(search.toLowerCase())
        ) &&
        (order.date || "").includes(dateSearch) &&
        (statusFilter === "All" || order.status === statusFilter)
    );
    const lowStockCount = productList.filter(
        (item) => item.stock <= 5
    ).length;
    const completedOrders = orders.filter(
        (order) => order.status === "Complete"
    ).length;
    const pendingOrders = orders.filter(
        (order) => order.status === "Pending"
    ).length;
    const completionPercentage = orders.length > 0
        ? Math.round((completedOrders / orders.length) * 100)
        : 0;

    return (
        <div className={darkMode ? "dashboard dark" : "dashboard"}>
            <h1>Dashboard</h1>
            <button onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
            <button onClick={() => window.location.reload()}>
                Logout
            </button>
            <input
                type="text"
                placeholder="Search by date (DD/MM/YYYY)"
                value={dateSearch}
                onChange={(e) => setDateSearch(e.target.value)}
            />
            <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
            >
                <option value="All">All Orders</option>
                <option value="Complete">Completed</option>
                <option value="Pending">Pending</option>
            </select>

            <div className="search">
                <input
                    type="text"
                    placeholder="Search here"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <button>Search</button>
                <button onClick={clearFilters}>
                    Clear Filters
                </button>

                <div className="add-order">
                    <input
                        type="text"
                        placeholder="Enter product name"
                        value={orderProduct}
                        onChange={(e) => setOrderProduct(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Enter the customer name"
                        value={customer}
                        onChange={(e) => setCustomer(e.target.value)}
                    />
                    <button onClick={addOrder}>Add Order</button>
                </div>

                <div className="add-users">
                    <input
                        type="text"
                        placeholder="Enter the Users name"
                        value={newUser}
                        onChange={(e) => setNewUser(e.target.value)}
                    />
                    <button onClick={addUser}>Add User</button>
                </div>

                <div className="add-product">
                    <input
                        type="text"
                        placeholder="Enter product name"
                        value={newProduct}
                        onChange={(e) => setNewProduct(e.target.value)}
                    />
                    <button onClick={addProduct}>Add Product</button>

                    <input
                        type="number"
                        placeholder="Enter product price"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                    />
                    <input
                        type="number"
                        placeholder="Enter product stock"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                    />
                </div>
            </div>

            <div className="user-list" id="users">

                <input
                    type="text"
                    placeholder="Search user"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                />

                {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                        <p key={user}>{user}
                            <button onClick={() => editUser(userList.indexOf(user))}>
                                Edit
                            </button>
                            <button onClick={() => deleteUser(userList.indexOf(user))}>
                                Delete
                            </button>
                        </p>
                    ))
                ) : (
                    <p>No users found</p>
                )}
            </div>

            <div className="cards">
                <div className="card">
                    <h3>Total Users</h3>
                    <h2>{users}</h2>
                </div>

                <div className="card">
                    <h3>Total Products</h3>
                    <h2>{products}</h2>
                </div>

                <div className="card">
                    <h3>Total Orders</h3>
                    <h2>{orders.length}</h2>
                </div>


                <div className="card">
                    <h3>Total Revenue</h3>
                    <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
                </div>
                <div className="card">
                    <h3>Low Stock Products</h3>
                    <h2>{lowStockCount}</h2>
                </div>
                <div className="card">
                    <h3>Completed Orders</h3>
                    <h2>{completedOrders}</h2>
                </div>
                <div className="card">
                    <h3>Pending Orders</h3>
                    <h2>{pendingOrders}</h2>
                </div>
                <div className="card">
                    <h3>Order Completion</h3>
                    <h2>{completionPercentage}%</h2>
                </div>
            </div>
            <div className="status-summary">
                <h2>Order Status Summary</h2>
                <p>Completed Orders: {completedOrders}</p>
                <p>Pending Orders: {pendingOrders}</p>
                <p>Total Revenue: ₹{totalRevenue.toLocaleString("en-IN")}</p>
                <div className="progress-container">
                    <div
                        className="progress-bar"
                        style={{ width: `${completionPercentage}%` }}
                    ></div>
                </div>
                <p>{completionPercentage}% Orders Completed</p>
            </div>

            <div className="product-list" id="products">
                <h2>Product List</h2>
                <input
                    type="text"
                    placeholder="Search product"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                />

                {filteredProducts.length > 0 ? (
                    filteredProducts.map((item, index) => (
                        <p key={index}>
                            {item.name} - ₹{item.price} - Stock: {item.stock}

                            {item.stock <= 5 && (
                                <span style={{ color: "red" }}>
                                    Low Stock!
                                </span>
                            )}
                            {item.stock === 0 && (
                                <span style={{ color: "red", fontWeight: "bold" }}>
                                    Out of Stock!
                                </span>
                            )}
                            <button onClick={() => editProduct(productList.indexOf(item))}>
                                Edit
                            </button>

                            <button onClick={() => deleteProduct(productList.indexOf(item))}>
                                Delete
                            </button>
                        </p>
                    ))
                ) : (
                    <p>No products  found</p>
                )}
            </div>
            <div className="settings" id="settings">
                <h2>Settings</h2>
                <p>Admin Dashboard Settings</p>
                <p>Welcome to Settings Page!</p>
            </div>


            <div className="recent-orders" id="orders">
                <h2>Recent Orders</h2>
                <button className="print-btn" onClick={() => window.print()}>
                    Print Orders
                </button>
                <button className="download-btn" onClick={exportOrders}>
                    Download Orders
                </button>

                <table>
                    <thead>
                        <tr>
                            <th>Orders ID</th>
                            <th>Customer</th>
                            <th>Product</th>
                            <th>Order Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredOrders.length > 0 ? (
                            filteredOrders.map((order) => (
                                <tr key={order.id}>
                                    <td>{order.id}</td>
                                    <td>{order.customer}</td>
                                    <td>{order.product}</td>
                                    <td>{order.date || "Not Available"}</td>
                                    <td className={order.status === "Complete" ? "Complete" : "pending"}>
                                        {order.status}
                                    </td>
                                    <td>
                                        <button
                                            className="edit-btn"
                                            onClick={() => editOrder(order.id)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() => deleteOrder(order.id)}
                                        >
                                            Delete
                                        </button>

                                        <button
                                            className="complete-btn"
                                            onClick={() => updateStatus(order.id)}
                                        >
                                            {order.status === "Complete" ? "Mark Pending" : "Complete"}

                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6">No orders found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Dashboard;
