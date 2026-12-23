
from flask import Flask, jsonify, request
from db import get_db_connection

app = Flask(__name__)

@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, OPTIONS"
    return response

# Food menu dat
food_items = [
    {
        "id": 1,
        "name": "Veg Burger",
        "price": 60,
        "calories": 350,
        "protein": 12,
        "carbs": 40,
        "fats": 15,
        "image": "assets/images/burger.jpg"
    },
    {
        "id": 2,
        "name": "Veg Sandwich",
        "price": 50,
        "calories": 250,
        "protein": 8,
        "carbs": 35,
        "fats": 9,
        "image": "assets/images/sandwich.jpg"
    },
    {
        "id": 3,
        "name": "Pizza",
        "price": 100,
        "calories": 450,
        "protein": 18,
        "carbs": 50,
        "fats": 20,
        "image": "assets/images/pizza.jpg"
    },
    {
        "id": 4,
        "name": "French Fries",
        "price": 70,
        "calories": 300,
        "protein": 4,
        "carbs": 40,
        "fats": 15,
        "image": "assets/images/fries.jpg"
    }
]

@app.route("/")
def home():
    return "Welcome to SMART-CANTEEN Backend!"

@app.route("/api/foods")
def get_foods():
    connection = get_db_connection()

    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM food_items")

    food_items = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(food_items)
@app.route("/api/orders", methods=["POST"])
def place_order():
    data = request.get_json()

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        "INSERT INTO orders (total_amount, status) VALUES (%s, %s)",
        (data["total_amount"], "Order Received")
    )

    order_id = cursor.lastrowid

    for item in data["items"]:
        cursor.execute(
            "INSERT INTO order_items (order_id, food_id, quantity) VALUES (%s, %s, %s)",
            (order_id, item["food_id"], item["quantity"])
        )

    connection.commit()
    cursor.close()
    connection.close()

    return jsonify({
        "message": "Order placed successfully",
        "order_id": order_id
    })
@app.route("/api/orders/<int:order_id>", methods=["GET"])
def get_order(order_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM orders WHERE order_id = %s",
        (order_id,)
    )

    order = cursor.fetchone()

    cursor.close()
    connection.close()

    if order:
        return jsonify(order)

    return jsonify({"message": "Order not found"}), 404
@app.route("/api/orders/<int:order_id>/status", methods=["PUT"])
def update_order_status(order_id):
    data = request.get_json()

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE orders SET status = %s WHERE order_id = %s",
        (data["status"], order_id)
    )

    connection.commit()

    cursor.close()
    connection.close()

    return jsonify({"message": "Order status updated successfully"})
@app.route("/api/admin/orders")
def get_all_orders():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM orders ORDER BY order_id DESC")
    orders = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(orders)
@app.route("/api/admin/foods", methods=["POST"])
def add_food():
    data = request.get_json()

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO food_items
        (name, price, calories, protein, carbs, fats, image)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """,
        (
            data["name"],
            data["price"],
            data["calories"],
            data["protein"],
            data["carbs"],
            data["fats"],
            "assets/images/default.jpg"
        )
    )

    connection.commit()
    cursor.close()
    connection.close()

    return jsonify({"message": "Food added successfully!"})
@app.route("/api/admin/foods/<int:food_id>", methods=["PUT"])
def update_food(food_id):
    data = request.get_json()

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        UPDATE food_items
        SET name=%s, price=%s, calories=%s,
            protein=%s, carbs=%s, fats=%s
        WHERE id=%s
        """,
        (
            data["name"],
            data["price"],
            data["calories"],
            data["protein"],
            data["carbs"],
            data["fats"],
            food_id
        )
    )

    connection.commit()
    cursor.close()
    connection.close()

    return jsonify({"message": "Food updated successfully!"})

@app.route("/api/admin/foods/<int:food_id>", methods=["DELETE"])
def delete_food(food_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM food_items WHERE id = %s",
        (food_id,)
    )

    connection.commit()
    cursor.close()
    connection.close()

    return jsonify({"message": "Food deleted successfully!"})

if __name__ == "__main__":
    app.run(debug=True)
