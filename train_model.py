"""
Script để train và export LightGBM model từ notebook
Bám sát cách train model trong notebook
"""
import pandas as pd
import numpy as np
import lightgbm as lgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import pickle

print("Loading data...")
df = pd.read_excel("merged_dataset.xlsx")
df["date"] = pd.to_datetime(df["date"], errors="coerce")
df["price"] = pd.to_numeric(df["price"], errors="coerce")

print("Cleaning data...")
# Remove missing values
df_clean = df.dropna(subset=["price", "name", "region", "date"])

# Remove outliers (similar to notebook approach)
Q1 = df_clean["price"].quantile(0.25)
Q3 = df_clean["price"].quantile(0.75)
IQR = Q3 - Q1
lower_bound = Q1 - 1.5 * IQR
upper_bound = Q3 + 1.5 * IQR

df_clean = df_clean[
    (df_clean["price"] >= lower_bound)
    & (df_clean["price"] <= upper_bound)
    & (df_clean["price"] > 0)
]

print("Creating features...")
# Create time features
df_clean["year"] = df_clean["date"].dt.year
df_clean["month"] = df_clean["date"].dt.month

# Encode categorical variables (same as notebook)
df_clean["name_code"] = df_clean["name"].astype("category").cat.codes
df_clean["region_code"] = df_clean["region"].astype("category").cat.codes

# Create mapping dictionaries for later use
name_mapping = dict(zip(df_clean["name"], df_clean["name_code"]))
region_mapping = dict(zip(df_clean["region"], df_clean["region_code"]))

# Reverse mappings (code -> name)
name_code_to_name = {v: k for k, v in name_mapping.items()}
region_code_to_region = {v: k for k, v in region_mapping.items()}

print("Preparing features and target...")
# Features and target (same as notebook)
features = ["name_code", "region_code", "year", "month"]
X = df_clean[features]
y = df_clean["price"]

print(f"Dataset shape: {X.shape}")
print(f"Features: {features}")
print(f"Price range: {y.min():.0f} - {y.max():.0f}")

# Split data (80% train, 20% test) - same as notebook
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"Training set: {X_train.shape[0]} samples")
print(f"Test set: {X_test.shape[0]} samples")

print("Training LightGBM model...")
# Train LightGBM model (same parameters as notebook)
lgb_model = lgb.LGBMRegressor(
    n_estimators=100, learning_rate=0.1, max_depth=6, random_state=42, verbose=-1
)

lgb_model.fit(X_train, y_train)

# Make predictions
y_pred_lgb = lgb_model.predict(X_test)

# Calculate metrics
mae_lgb = mean_absolute_error(y_test, y_pred_lgb)
mse_lgb = mean_squared_error(y_test, y_pred_lgb)
rmse_lgb = np.sqrt(mse_lgb)
r2_lgb = r2_score(y_test, y_pred_lgb)

print("\n=== LightGBM Results ===")
print(f"MAE: {mae_lgb:.2f}")
print(f"RMSE: {rmse_lgb:.2f}")
print(f"R²: {r2_lgb:.4f}")
print(f"Mean actual price: {y_test.mean():.2f}")
print(f"Mean predicted price: {y_pred_lgb.mean():.2f}")

print("\nSaving model and mappings...")
# Save model
joblib.dump(lgb_model, "model/lgb_model.pkl")
print("✓ Model saved to model/lgb_model.pkl")

# Save mappings
mappings = {
    "name_to_code": name_mapping,
    "region_to_code": region_mapping,
    "code_to_name": name_code_to_name,
    "code_to_region": region_code_to_region,
    "unique_names": sorted([str(x) for x in df_clean["name"].unique().tolist()]),
    "unique_regions": sorted([str(x) for x in df_clean["region"].unique().tolist()]),
}

with open("model/mappings.pkl", "wb") as f:
    pickle.dump(mappings, f)
print("✓ Mappings saved to model/mappings.pkl")

# Save cleaned dataset for historical lookup
df_clean[["name", "region", "date", "price", "year", "month"]].to_csv(
    "data/cleaned_data.csv", index=False
)
print("✓ Cleaned data saved to data/cleaned_data.csv")

print("\n✅ Model training completed successfully!")

