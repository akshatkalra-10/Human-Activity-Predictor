import pandas as pd
import os
from sklearn.linear_model import LogisticRegression

# Load dataset
data_dir = os.path.join(os.path.dirname(__file__), "data")
X_train = pd.read_csv(os.path.join(data_dir, "X_train.txt"), sep=r'\s+', header=None)
y_train = pd.read_csv(os.path.join(data_dir, "y_train.txt"), sep=r'\s+', header=None)


model = LogisticRegression(max_iter=1000)
model.fit(X_train, y_train.values.ravel())

def predict_activity(file_path):
    data = pd.read_csv(file_path, sep=r'\s+', header=None)
    prediction = model.predict(data)
    return prediction[0]

def predict_from_text(text):
    """Predict activity from raw text input (space/comma separated numbers)."""
    import io
    # Support both comma and space separated values
    text = text.strip().replace(',', ' ')
    data = pd.read_csv(io.StringIO(text), sep=r'\s+', header=None)
    prediction = model.predict(data)
    return prediction[0]