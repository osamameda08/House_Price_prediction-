import numpy as np
import pandas as pd
import os
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import make_column_transformer
from sklearn import set_config
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import pickle

print("Files in data directory:")
for dirname, _, filenames in os.walk('../data'):
    for filename in filenames:
        print(os.path.join(dirname, filename))

# 1. Load the data
print("\n=== Loading data ===")
data = pd.read_csv('../data/train.csv')
print(f"Data shape: {data.shape}")
print(data.head())

# 2. Explore missing values
print("\n=== Missing values ===")
print(data.isnull().sum())

# 3. Clean the data
print("\n=== Cleaning data ===")
data.LotFrontage = data.LotFrontage.fillna(data.LotFrontage.median())
data.MasVnrArea = data.MasVnrArea.fillna(0)
data.GarageType = data.GarageType.fillna('None')

# Id is just a row identifier, drop it
data = data.drop(columns=['Id'])
print("Missing values after cleaning:")
print(data.isnull().sum())

# 4. Encode categorical columns
print("\n=== Encoding categorical columns ===")
data['CentralAir'] = data['CentralAir'].replace('Y', 1).replace('N', 0)
print(data.head())

# 5. Split features and target
print("\n=== Splitting features and target ===")
x = data.drop(columns=['SalePrice'])
y = data['SalePrice']
print(f"Features shape: {x.shape}")
print(f"Target shape: {y.shape}")

# 6. Build the column transformer
print("\n=== Building column transformer ===")
num_cols = ['LotArea', 'LotFrontage', 'OverallQual', 'OverallCond', 'YearBuilt',
            'YearRemodAdd', 'MasVnrArea', 'TotalBsmtSF', '1stFlrSF', '2ndFlrSF',
            'GrLivArea', 'FullBath', 'HalfBath', 'BedroomAbvGr', 'TotRmsAbvGrd',
            'Fireplaces', 'GarageCars', 'GarageArea', 'WoodDeckSF', 'OpenPorchSF',
            'PoolArea', 'MoSold', 'YrSold', 'CentralAir', 'MSSubClass']
cat_cols = ['Neighborhood', 'HouseStyle', 'GarageType', 'KitchenQual']

trans = make_column_transformer(
    (StandardScaler(), num_cols),
    (OneHotEncoder(handle_unknown='ignore'), cat_cols),
    remainder='passthrough'
)
set_config(display='diagram')
print("Column transformer created")

# 7. Train / test split
print("\n=== Train/test split ===")
x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42)
print(f"Train shape: {x_train.shape}")
print(f"Test shape: {x_test.shape}")

# 8. Model 1 — Linear Regression
print("\n=== Model 1: Linear Regression ===")
model = LinearRegression()
pipe = make_pipeline(trans, model)
pipe.fit(x_train, y_train)
print("Linear Regression model trained")

pred = pipe.predict(x_test)
print(f"First 10 predictions: {pred[:10]}")

print('MAE: {:.2f}'.format(mean_absolute_error(y_test, pred)))
print('RMSE: {:.2f}'.format(mean_squared_error(y_test, pred) ** 0.5))
print('R2 score: {:.4f}'.format(r2_score(y_test, pred)))

# 9. Predict on the held-out test set
print("\n=== Predicting on test set ===")
test_data = pd.read_csv('../data/test.csv')

test_data.LotFrontage = test_data.LotFrontage.fillna(test_data.LotFrontage.median())
test_data.MasVnrArea = test_data.MasVnrArea.fillna(0)
test_data.GarageType = test_data.GarageType.fillna('None')
test_data['CentralAir'] = test_data['CentralAir'].replace('Y', 1).replace('N', 0)

ids = test_data['Id']
test_data = test_data.drop(columns=['Id'])
print(f"Test data shape: {test_data.shape}")

final_pred = pipe.predict(test_data)
print(f"First 10 predictions: {final_pred[:10]}")

submission = pd.DataFrame({'Id': ids, 'SalePrice': final_pred.round(0).astype(int)})
submission.to_csv('submission.csv', index=False)
print("\nSubmission file created:")
print(submission.head())

# 11. Export the winning pipeline
print("\n=== Exporting best model ===")
best_pipe = pipe
with open('../backend/model.pkl', 'wb') as f:
    pickle.dump(best_pipe, f)

print('Saved model to ../backend/model.pkl')
print("\n=== Execution completed successfully ===")
