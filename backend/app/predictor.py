import pandas as pd

from app.model_loader import (
    rf_model,
    lgb_model,
    xgb_model,
    label_encoder
)

from app.feature_extractor import FeatureExtractor


class Predictor:

    def predict(self, flow):

        features = FeatureExtractor.extract(flow)

        row = {}

        # Create complete feature vector
        for feature in xgb_model.feature_names_in_:
            row[feature] = features.get(feature, 0)

        df = pd.DataFrame([row])

        # -----------------------------
        # Random Forest
        # -----------------------------
        rf_prediction = rf_model.predict(df)[0]
        rf_label = label_encoder.inverse_transform([rf_prediction])[0]
        rf_confidence = float(max(rf_model.predict_proba(df)[0]))

        # -----------------------------
        # LightGBM
        # -----------------------------
        lgb_prediction = lgb_model.predict(df)[0]
        lgb_label = label_encoder.inverse_transform([lgb_prediction])[0]
        lgb_confidence = float(max(lgb_model.predict_proba(df)[0]))

        # -----------------------------
        # XGBoost
        # -----------------------------
        xgb_prediction = xgb_model.predict(df)[0]
        xgb_label = label_encoder.inverse_transform([xgb_prediction])[0]
        xgb_confidence = float(max(xgb_model.predict_proba(df)[0]))

        return {

            # Active deployed model
            "label": xgb_label,
            "confidence": xgb_confidence,

            # All model predictions
            "models": {

                "Random Forest": {
                    "label": rf_label,
                    "confidence": rf_confidence
                },

                "LightGBM": {
                    "label": lgb_label,
                    "confidence": lgb_confidence
                },

                "XGBoost": {
                    "label": xgb_label,
                    "confidence": xgb_confidence
                }

            },

            "features": features

        }