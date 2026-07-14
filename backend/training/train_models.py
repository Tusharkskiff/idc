import os
import glob
import joblib
import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score

from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier


print("=" * 60)
print("Loading Dataset...")
print("=" * 60)

csv_files = glob.glob("../dataset/*.csv")

dfs = []

for file in csv_files:
    print("Reading:", os.path.basename(file))

    df = pd.read_csv(file)

    dfs.append(df)

data = pd.concat(dfs, ignore_index=True)

print("\nTotal Rows:", len(data))


# Remove spaces from column names
data.columns = data.columns.str.strip()


# Replace Inf values
data.replace([np.inf, -np.inf], np.nan, inplace=True)


# Remove missing values
data.dropna(inplace=True)


print("Rows after cleaning:", len(data))


# ----------------------------
# Sample dataset
# ----------------------------

MAX_ROWS = 300000

if len(data) > MAX_ROWS:
    data = data.sample(MAX_ROWS, random_state=42)

print("Rows used for training:", len(data))


# ----------------------------
# Features & Labels
# ----------------------------

X = data.drop("Label", axis=1)

y = data["Label"]


# Encode labels
encoder = LabelEncoder()

y = encoder.fit_transform(y)


X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


os.makedirs("../models", exist_ok=True)


###########################################################
# Random Forest
###########################################################

print("\nTraining Random Forest...")

rf = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    n_jobs=-1
)

rf.fit(X_train, y_train)

pred = rf.predict(X_test)

print("RF Accuracy:", accuracy_score(y_test, pred))

joblib.dump(rf, "../models/random_forest.pkl")


###########################################################
# XGBoost
###########################################################

print("\nTraining XGBoost...")

xgb = XGBClassifier(
    n_estimators=100,
    max_depth=8,
    learning_rate=0.1,
    tree_method="hist",
    random_state=42
)

xgb.fit(X_train, y_train)

pred = xgb.predict(X_test)

print("XGB Accuracy:", accuracy_score(y_test, pred))

joblib.dump(xgb, "../models/xgboost.pkl")


###########################################################
# LightGBM
###########################################################

print("\nTraining LightGBM...")

lgb = LGBMClassifier(
    n_estimators=100,
    random_state=42
)

lgb.fit(X_train, y_train)

pred = lgb.predict(X_test)

print("LGB Accuracy:", accuracy_score(y_test, pred))

joblib.dump(lgb, "../models/lightgbm.pkl")


joblib.dump(encoder, "../models/label_encoder.pkl")

print("\nDone.")
print("Models saved inside backend/models/")