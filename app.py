"""
Flask app cho website dự đoán giá nông sản
Sử dụng LightGBM model đã train
"""
from flask import Flask, render_template, request, jsonify
import pandas as pd
import numpy as np
import joblib
import pickle
from datetime import datetime
import os

app = Flask(__name__)

# Load model and mappings
print("Loading model and mappings...")
try:
    model = joblib.load("model/lgb_model.pkl")
    with open("model/mappings.pkl", "rb") as f:
        mappings = pickle.load(f)
    print("✓ Model loaded successfully")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None
    mappings = None

# Load historical data for lookup
try:
    df_history = pd.read_csv("data/cleaned_data.csv")
    df_history["date"] = pd.to_datetime(df_history["date"])
    print("✓ Historical data loaded")
except Exception as e:
    print(f"Warning: Could not load historical data: {e}")
    df_history = None


@app.route("/")
def index():
    """Trang chủ với form dự đoán"""
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    """API endpoint để dự đoán giá"""
    if model is None or mappings is None:
        return jsonify({"error": "Model not loaded"}), 500

    try:
        data = request.get_json()
        product_name = data.get("product")
        region_name = data.get("region")
        year = int(data.get("year"))
        month = int(data.get("month"))

        # Convert to codes
        name_code = mappings["name_to_code"].get(product_name)
        region_code = mappings["region_to_code"].get(region_name)

        if name_code is None:
            return jsonify({"error": f"Product '{product_name}' not found"}), 400
        if region_code is None:
            return jsonify({"error": f"Region '{region_name}' not found"}), 400

        # Prepare input for prediction
        input_data = pd.DataFrame(
            {
                "name_code": [name_code],
                "region_code": [region_code],
                "year": [year],
                "month": [month],
            }
        )

        # Make prediction
        predicted_price = model.predict(input_data)[0]

        # Get historical average for comparison
        historical_avg = None
        if df_history is not None:
            historical_data = df_history[
                (df_history["name"] == product_name)
                & (df_history["region"] == region_name)
            ]
            if len(historical_data) > 0:
                historical_avg = float(historical_data["price"].mean())

        return jsonify(
            {
                "predicted_price": float(predicted_price),
                "product": product_name,
                "region": region_name,
                "year": year,
                "month": month,
                "historical_avg": historical_avg,
            }
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/products")
def get_products():
    """API trả về danh sách sản phẩm"""
    if mappings is None:
        return jsonify({"error": "Mappings not loaded"}), 500
    return jsonify({"products": mappings["unique_names"]})


@app.route("/api/regions")
def get_regions():
    """API trả về danh sách vùng"""
    if mappings is None:
        return jsonify({"error": "Mappings not loaded"}), 500
    return jsonify({"regions": mappings["unique_regions"]})


@app.route("/history")
def history():
    """Trang tra cứu giá lịch sử"""
    return render_template("history.html")


@app.route("/api/history", methods=["POST"])
def get_history():
    """API trả về dữ liệu lịch sử"""
    if df_history is None:
        return jsonify({"error": "Historical data not available"}), 500

    try:
        data = request.get_json()
        product = data.get("product", "")
        region = data.get("region", "")
        start_date = data.get("start_date")
        end_date = data.get("end_date")

        # Filter data
        filtered = df_history.copy()

        if product:
            filtered = filtered[filtered["name"] == product]
        if region:
            filtered = filtered[filtered["region"] == region]
        if start_date:
            start_date = pd.to_datetime(start_date)
            filtered = filtered[filtered["date"] >= start_date]
        if end_date:
            end_date = pd.to_datetime(end_date)
            filtered = filtered[filtered["date"] <= end_date]

        # Sort by date
        filtered = filtered.sort_values("date")

        # Convert to dict for JSON
        result = filtered[["name", "region", "date", "price"]].to_dict("records")
        for r in result:
            r["date"] = r["date"].strftime("%Y-%m-%d")

        return jsonify({"data": result, "count": len(result)})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/compare")
def compare():
    """Trang so sánh giá"""
    return render_template("compare.html")


@app.route("/api/compare", methods=["POST"])
def compare_prices():
    """API so sánh giá giữa các sản phẩm/vùng"""
    if df_history is None:
        return jsonify({"error": "Historical data not available"}), 500

    try:
        data = request.get_json()
        products = data.get("products", [])
        regions = data.get("regions", [])
        year = data.get("year")

        if not products and not regions:
            return jsonify({"error": "Please select at least one product or region"}), 400

        filtered = df_history.copy()

        if products:
            filtered = filtered[filtered["name"].isin(products)]
        if regions:
            filtered = filtered[filtered["region"].isin(regions)]
        if year:
            filtered = filtered[filtered["year"] == year]

        # Group and aggregate
        if products and not regions:
            # Compare products
            result = (
                filtered.groupby("name")["price"]
                .agg(["mean", "min", "max", "count"])
                .reset_index()
            )
            result.columns = ["name", "avg_price", "min_price", "max_price", "count"]
        elif regions and not products:
            # Compare regions
            result = (
                filtered.groupby("region")["price"]
                .agg(["mean", "min", "max", "count"])
                .reset_index()
            )
            result.columns = ["region", "avg_price", "min_price", "max_price", "count"]
        else:
            # Compare both
            result = (
                filtered.groupby(["name", "region"])["price"]
                .agg(["mean", "min", "max", "count"])
                .reset_index()
            )
            result.columns = [
                "name",
                "region",
                "avg_price",
                "min_price",
                "max_price",
                "count",
            ]

        return jsonify({"data": result.to_dict("records")})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)

