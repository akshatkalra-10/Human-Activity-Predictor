import pandas as pd
import os
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

# Load data
data_dir = os.path.join(os.path.dirname(__file__), "data")
X_train = pd.read_csv(os.path.join(data_dir, "X_train.txt"), sep=r'\s+', header=None)
y_train = pd.read_csv(os.path.join(data_dir, "y_train.txt"), sep=r'\s+', header=None)

X_test = pd.read_csv(os.path.join(data_dir, "X_test.txt"), sep=r'\s+', header=None)
y_test = pd.read_csv(os.path.join(data_dir, "y_test.txt"), sep=r'\s+', header=None)

# Train model
model = LogisticRegression(max_iter=1000)
model.fit(X_train, y_train.values.ravel())

# Predict
y_pred = model.predict(X_test)

# Accuracy
print("Accuracy:", accuracy_score(y_test, y_pred))


# EDGE
def edge_device(input_data):
    return model.predict([input_data])

# FOG
def fog_layer(data):
    print("Fog Layer received:", data)
    return data

# CLOUD
def cloud_layer(data):
    print("Cloud storing:", data)

# Run full flow
sample = X_test.iloc[0]

edge_output = edge_device(sample)
fog_output = fog_layer(edge_output)
cloud_layer(fog_output)