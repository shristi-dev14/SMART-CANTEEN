const ordersList = document.getElementById("orders-list");

async function loadOrders() {
    try {
        const response = await fetch("http://127.0.0.1:5000/api/admin/orders");
        const orders = await response.json();

        ordersList.innerHTML = "";

        orders.forEach(function(order) {
            ordersList.innerHTML += `
                <div>
                    <h3>Order ID: ${order.order_id}</h3>
                    <p>Total: ₹${order.total_amount}</p>
                    <p>Status: ${order.status}</p>

                    <select id="status-${order.order_id}">
    <option value="Order Received" ${order.status === "Order Received" ? "selected" : ""}>Order Received</option>
    <option value="Preparing" ${order.status === "Preparing" ? "selected" : ""}>Preparing</option>
    <option value="Ready for Pickup" ${order.status === "Ready for Pickup" ? "selected" : ""}>Ready for Pickup</option>
    <option value="Completed" ${order.status === "Completed" ? "selected" : ""}>Completed</option>
</select>

                    <button onclick="updateStatus(${order.order_id})">
                        Update Status
                    </button>
                </div>
                <hr>
            `;
        });

    } catch (error) {
        console.log("Error:", error);
    }
}

async function updateStatus(orderId) {
    const newStatus = document.getElementById(
        "status-" + orderId
    ).value;

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/orders/${orderId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Update failed");
        }

        alert("Order status updated successfully!");

        loadOrders();

    } catch (error) {
        alert("Error: " + error.message);
    }
}

loadOrders();
const foodForm = document.getElementById("food-form");
let editingFoodId = null;
const foodList = document.getElementById("food-list");

foodForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const foodData = {
        name: document.getElementById("food-name").value,
        price: document.getElementById("food-price").value,
        calories: document.getElementById("food-calories").value,
        protein: document.getElementById("food-protein").value,
        carbs: document.getElementById("food-carbs").value,
        fats: document.getElementById("food-fats").value
    };

    if (editingFoodId !== null) {
    const response = await fetch(
        `http://127.0.0.1:5000/api/admin/foods/${editingFoodId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(foodData)
        }
    );

    if (!response.ok) {
        throw new Error("Failed to update food");
    }

    alert("Food updated successfully!");
    editingFoodId = null;
    foodForm.reset();
    loadFoods();
    return;
}

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/admin/foods",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(foodData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to add food");
        }

        alert("Food added successfully!");
        foodForm.reset();
        loadFoods();

    } catch (error) {
        alert("Error: " + error.message);
    }
});
async function loadFoods() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/foods"
        );

        const foods = await response.json();

        foodList.innerHTML = "";

        foods.forEach(function(food) {
            foodList.innerHTML += `
                <div>
                    <h3>${food.name}</h3>
                    <p>Price: ₹${food.price}</p>
                    <p>Calories: ${food.calories} kcal</p>
                    <p>Protein: ${food.protein} g</p>
                    <p>Carbs: ${food.carbs} g</p>
                    <p>Fats: ${food.fats} g</p>
                    <button onclick="editFood(${food.id})">
                         Edit
                    </button>
                    <button onclick="deleteFood(${food.id})">
                         Delete
                    </button>

                </div>
                <hr>
            `;
        });

    } catch (error) {
        console.log("Food loading error:", error);
    }
}

loadFoods();
async function editFood(foodId) {
    const response = await fetch(
        "http://127.0.0.1:5000/api/foods"
    );

    const foods = await response.json();

    const food = foods.find(item => item.id === foodId);
    editingFoodId = foodId;

    document.getElementById("food-name").value = food.name;
    document.getElementById("food-price").value = food.price;
    document.getElementById("food-calories").value = food.calories;
    document.getElementById("food-protein").value = food.protein;
    document.getElementById("food-carbs").value = food.carbs;
    document.getElementById("food-fats").value = food.fats;
}
async function deleteFood(foodId) {
    const confirmDelete = confirm("Are you sure you want to delete this food?");

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/admin/foods/${foodId}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete food");
        }

        alert("Food deleted successfully!");
        loadFoods();

    } catch (error) {
        alert("Error: " + error.message);
    }
}