import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib

# Synthetic student dataset for prototype/demo purposes
data = {
    "attendance": [
        95, 91, 88, 85, 82, 79, 76, 74, 72, 70,
        68, 65, 62, 59, 56, 53, 50, 48, 45, 42,
        97, 93, 89, 86, 81, 77, 73, 69, 64, 58
    ],
    "gpa": [
        9.1, 8.8, 8.5, 8.2, 8.0, 7.8, 7.6, 7.4, 7.2, 7.0,
        6.8, 6.6, 6.4, 6.1, 5.9, 5.7, 5.5, 5.2, 4.9, 4.5,
        9.3, 8.9, 8.6, 8.1, 7.7, 7.5, 7.1, 6.7, 6.0, 5.4
    ],
    "failed_subjects": [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 1, 1, 1, 1, 2, 2, 3, 4,
        0, 0, 0, 0, 0, 0, 1, 1, 2, 2
    ],
    "assignment_completion": [
        98, 96, 94, 92, 90, 89, 87, 85, 83, 81,
        79, 77, 74, 70, 67, 63, 58, 52, 47, 40,
        99, 95, 93, 91, 88, 84, 80, 75, 65, 55
    ],
    "engagement_score": [
        95, 92, 90, 88, 85, 83, 81, 79, 76, 74,
        72, 69, 66, 63, 60, 56, 52, 48, 42, 35,
        97, 94, 91, 89, 86, 82, 78, 70, 61, 50
    ],
    "risk": [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 1, 1, 1, 1, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 1, 1
    ]
}

df = pd.DataFrame(data)

X = df.drop("risk", axis=1)
y = df["risk"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.25,
    random_state=42,
    stratify=y
)

model = RandomForestClassifier(
    n_estimators=200,
    random_state=42,
    class_weight="balanced"
)

model.fit(X_train, y_train)

predictions = model.predict(X_test)
accuracy = accuracy_score(y_test, predictions)

print(f"Model accuracy on demo test data: {accuracy:.2%}")

joblib.dump(model, "dropout_model.pkl")

print("✅ EDUVIGIL ML model trained successfully!")
print("✅ Model saved as dropout_model.pkl")