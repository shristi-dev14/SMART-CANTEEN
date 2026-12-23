
const foodList = document.getElementById("food-list");
const cartItems = document.getElementById("cart-items");
const totalPrice = document.getElementById("total-price");

let foodItems = [];
let cart = [];

// Backend se food data lena
fetch("http://127.0.0.1:5000/api/foods")
    .then(response => response.json())
    .then(data => {
        foodItems = data;

        foodItems.forEach(function(food) {
            foodList.innerHTML += `
                <div class="food-card">
                    <img src="${food.image}" alt="${food.name}">
                    <h3>${food.name}</h3>
                    <p>Price: ₹${food.price}</p>
                    <p>Calories: ${food.calories} kcal</p>
                    <p>Protein: ${food.protein} g</p>
                    <p>Carbs: ${food.carbs} g</p>
                    <p>Fats: ${food.fats} g</p>
                    <button onclick="addToCart(${food.id})">
                        Add to Cart
                    </button>
                </div>
            `;
        });
    })
    .catch(error => console.log("Error:", error));

// Cart mein food add karna
function addToCart(foodId) {
    const food = foodItems.find(item => item.id === foodId);
    cart.push(food);
    displayCart();
}

// Cart display karna
function displayCart() {
    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach(function(food, index) {
        total += Number(food.price);

        cartItems.innerHTML += `
            <p>
                ${food.name} - ₹${food.price}
                <button onclick="removeFromCart(${index})">
                    Remove
                </button>
            </p>
        `;
    });

    totalPrice.innerText = "Total: ₹" + total;
}

// Cart se food remove karna
function removeFromCart(index) {
    cart.splice(index, 1);
    displayCart();
}

async function placeOrder() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const total = cart.reduce(
        (sum, food) => sum + Number(food.price), 0
    );

    const items = cart.map(food => ({
        food_id: food.id,
        quantity: 1
    }));

    try {
        const response = await fetch("http://127.0.0.1:5000/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                total_amount: total,
                items: items
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Order failed");
        }

        document.getElementById("order-id").innerText =
            "Order ID: " + data.order_id;

        document.getElementById("status").innerText =
            "Status: Order Received";
        localStorage.setItem("lastOrderId", data.order_id);

        alert("Order placed successfully!");

        cart = [];
        displayCart();

    } catch (error) {
        alert("Order failed: " + error.message);
    }
}
async function trackOrder() {
    const orderId = localStorage.getItem("lastOrderId");

    if (!orderId) {
        alert("No order found!");
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/orders/${orderId}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        document.getElementById("status").innerText =
            "Status: " + data.status;

    } catch (error) {
        alert("Tracking failed: " + error.message);
    }
}

