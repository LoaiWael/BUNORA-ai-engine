# ☕ BUNORA — Coffee Intelligence Platform

<p align="center">
  <img src="docs/assets/bunora-logo.png" alt="BUNORA Logo" width="325"/>
</p>

<h3 align="center">Understand Your Coffee. Discover Its Quality. Brew It Better.</h3>

<p align="center">
  An AI-powered coffee intelligence platform designed to help everyday coffee consumers better understand their coffee beans and make more informed brewing decisions.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-orange" />
  <img src="https://img.shields.io/badge/Python-3.x-blue" />
  <img src="https://img.shields.io/badge/Machine%20Learning-Scikit--learn-green" />
  <img src="https://img.shields.io/badge/Platform-Web%20Application-purple" />
</p>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [How BUNORA Works](#-how-bunora-works)
- [User Journey](#-user-journey)
- [System Architecture](#-system-architecture)
- [Machine Learning Pipeline](#-machine-learning-pipeline)
- [Dataset](#-dataset)
- [Data Preprocessing](#-data-preprocessing)
- [Model Development & Evaluation](#-model-development--evaluation)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Current Limitations](#-current-limitations)
- [Future Improvements](#-future-improvements)
- [Contributing](#-contributing)

---

## 🌱 Overview

**BUNORA** is an AI-powered Coffee Intelligence Platform that helps consumers understand the coffee they purchase.

Coffee quality can be difficult to evaluate for everyday consumers. Information such as coffee origin, species, variety, and processing method is often unfamiliar, while professional coffee grading systems are not always accessible to regular buyers.

BUNORA aims to bridge this gap by transforming basic coffee information into understandable insights and practical recommendations.

The platform is designed around a simple idea:

> You should not need to be a coffee expert to understand your coffee.

Users provide a few details about their coffee beans, and the platform uses a machine learning model to estimate a coffee quality score and communicate the result in a user-friendly way.

## 🎯 The Problem

Many coffee consumers face challenges when choosing and preparing coffee:

- Coffee labels contain technical terms that are difficult for beginners to understand.
- Consumers may not know how origin, variety, and processing methods relate to coffee characteristics.
- Professional coffee quality evaluations require specialized knowledge.
- Buyers often lack practical guidance on brewing and storing their coffee.

BUNORA focuses on making coffee information more accessible and actionable.

## 💡 Our Solution

BUNORA provides a simplified experience through which users can:

1. Enter basic information about their coffee.
2. Submit the information for AI-powered analysis.
3. Receive an estimated coffee quality score.
4. Understand the result through clear explanations.
5. Get practical recommendations for brewing and storage.

### Core Input Features

| Feature | Description |
|---|---|
| Species | Arabica or Robusta |
| Country of Origin | Country where the coffee was produced |
| Variety | Coffee variety, when known |
| Processing Method | Washed, Natural, Honey, or other |
| Roast Level | Light, Medium, Dark, or Unknown |
| Bean Form | Whole Bean, Ground, or Unknown |
| Coffee Image | Optional image upload, depending on application implementation |

The current quality prediction model uses four categorical features:

- Species
- Country of Origin
- Variety
- Processing Method

Roast Level and Bean Form are not currently training features in the quality prediction model.

## ⚙️ How BUNORA Works

BUNORA is designed to hide technical complexity from the user.

The user does not need to understand machine learning, data preprocessing, or model training.

They simply provide the available coffee information and receive an understandable result.

The platform separates two responsibilities:

- **Machine Learning:** Estimates the coffee quality score from supported input features.
- **Recommendation Layer:** Converts available information into useful, consumer-friendly guidance.

## 👤 User Journey

The following diagram describes the intended user experience:

```mermaid
flowchart TD
    A([Start]) --> B[Open BUNORA]
    B --> C[Explore the Platform]
    C --> D[Enter Coffee Information]

    D --> E[Select Coffee Species]
    E --> F[Select Country of Origin]
    F --> G[Select Coffee Variety]
    G --> H[Select Processing Method]

    H --> I[Add Optional Coffee Details]
    I --> J[Submit Coffee Information]

    J --> K{Are Inputs Valid?}

    K -- No --> L[Display Validation Message]
    L --> D

    K -- Yes --> M[Send Data to Backend]
    M --> N[Preprocess Input Features]
    N --> O[Load Trained ML Model]
    O --> P[Predict Coffee Quality Score]

    P --> Q[Generate User-Friendly Explanation]
    Q --> R[Display Results]
    R --> S[Show Practical Recommendations]
    S --> T([End])
```

## 🏗️ System Architecture

The platform follows a frontend-backend-machine-learning architecture.

### 1. Frontend Layer

Responsible for:

- User interface and navigation.
- Coffee information forms.
- Input validation.
- Displaying prediction results.
- Presenting recommendations.

### 2. Backend Layer

Responsible for:

- Receiving user input.
- Validating incoming data.
- Preparing features for prediction.
- Loading the trained machine learning model.
- Returning prediction results to the frontend.

### 3. Machine Learning Layer

Responsible for:

- Dataset preparation.
- Feature preprocessing.
- Model training.
- Model comparison.
- Hyperparameter tuning.
- Model evaluation and serialization.

### 4. Recommendation Layer

Designed to translate available coffee information and prediction results into practical recommendations for consumers.

---

## 🧠 Machine Learning Pipeline

The current machine learning workflow is built around a supervised regression problem.

**Objective:** Predict `Total.Cup.Points` using basic coffee metadata.

### Pipeline Workflow

```mermaid
flowchart TD
    A[Coffee Quality Dataset] --> B[Data Inspection]
    B --> C[Feature Selection]
    C --> D[Train-Test Split]

    D --> E[Training Data]
    D --> F[Holdout Test Data]

    E --> G[Preprocessing Pipeline]
    G --> H[Missing Value Imputation]
    H --> I[One-Hot Encoding]
    I --> J[Model Training]

    J --> K[5-Fold Cross Validation]
    K --> L[Model Comparison]
    L --> M[Hyperparameter Tuning]
    M --> N[Final Model]

    N --> O[Holdout Test Evaluation]
    F --> O

    O --> P[MAE / RMSE / R2]
    P --> Q[Save Trained Model]
```

### Selected Features

```python
feature_cols = [
    "Species",
    "Country.of.Origin",
    "Variety",
    "Processing.Method"
]

target_col = "Total.Cup.Points"
```

The target is a continuous numerical value, making this a regression task.

## 📊 Dataset

The project currently uses the following public dataset:

**Coffee Quality Database from CQI**

- Source: [Kaggle — Coffee Quality Database from CQI](https://www.kaggle.com/datasets/volpatto/coffee-quality-database-from-cqi)
- CSV File: `merged_data_cleaned.csv`
- Number of records: 1,339
- Number of original columns: 44
- Target variable: `Total.Cup.Points`

### Dataset Selection

The dataset was selected because it contains coffee metadata and quality evaluation scores, allowing the development of a supervised regression model.

### Important Dataset Consideration

The original dataset contains sensory evaluation columns such as:

- Aroma
- Flavor
- Aftertaste
- Acidity
- Body
- Balance
- Uniformity
- Clean Cup
- Sweetness
- Cupper Points

These columns are not used as input features because they are closely related to the target quality score.

Including them could introduce target leakage and produce misleading evaluation results.

## 🧹 Data Preprocessing

The current preprocessing pipeline includes:

### Missing Value Handling

Missing categorical values are handled using:

`SimpleImputer(strategy="constant", fill_value="Unknown")`

This preserves records without inventing unsupported category values.

### Categorical Encoding

`OneHotEncoder(handle_unknown="ignore")`

This transforms categorical inputs into numerical representations while allowing the model to handle previously unseen categories.

### Pipeline Integration

Preprocessing is integrated into the Scikit-learn Pipeline.

This ensures that preprocessing parameters are learned from training data rather than the complete dataset before splitting.

---

## 🤖 Model Development & Evaluation

Several regression algorithms were evaluated using 5-Fold Cross Validation.

### Models Compared

- Linear Regression
- Ridge Regression
- Random Forest Regressor
- Extra Trees Regressor
- Gradient Boosting Regressor
- XGBoost Regressor

A Dummy Regressor was also used as a baseline, predicting the training-set mean.

### Cross Validation Results

| Model | CV MAE |
|---|---:|
| Gradient Boosting | **1.6992** |
| Ridge Regression | 1.7059 |
| Linear Regression | 1.7321 |
| Random Forest | 1.7538 |
| XGBoost | 1.8132 |
| Extra Trees | 1.8342 |

**Current selected model:** Gradient Boosting Regressor.

It achieved the lowest average MAE among the evaluated models.

### Holdout Test Results

| Metric | Gradient Boosting | Baseline |
|---|---:|---:|
| MAE | **1.9243** | 2.1177 |
| RMSE | 5.5728 | Not recorded |
| R² | 0.0249 | Not recorded |

### Understanding the Metrics

- **MAE:** Average absolute difference between actual and predicted scores.
- **RMSE:** Penalizes larger prediction errors more heavily.
- **R²:** Measures how much of the target variance is explained by the model.

### Evaluation Interpretation

The selected model currently achieves a lower MAE than the Dummy Regressor baseline.

However, its R² score is close to zero, indicating limited explanatory power with the currently selected input features.

Therefore, the model should be considered an experimental baseline rather than a highly reliable coffee grading system.

Further investigation and model improvement are required before making strong claims about prediction accuracy.

---

## 📁 Project Structure

```text
BUNORA/
│
├── backend/
│   ├── app/
│   │   └── # Backend application modules
│   │
│   └── models/
│       ├── coffee_model.joblib
│       └── # Training metadata and related artifacts
│
├── datasets/
│   └── merged_data_cleaned.csv
│
├── frontend/
│   └── src/
│       └── components/
│
├── requirements.txt
├── train.py
└── README.md
```

## 🚀 Installation & Setup

### Prerequisites

- Python 3.x
- pip
- Git
- A code editor such as Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd BUNORA
```

### 2. Create a Virtual Environment

**Windows:**

```powershell
python -m venv .venv
.venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Prepare the Dataset

Download the dataset from Kaggle and place the CSV file inside:

```text
datasets/merged_data_cleaned.csv
```

### 5. Train the Model

Run the training script from the project root:

```bash
python train.py
```

After successful training, the model and training artifacts are saved inside:

```text
backend/models/
```

### 6. Run the Application

The frontend and backend run instructions will be documented here once their final application entry points and commands are established.

---

## ⚠️ Current Limitations

BUNORA is currently under development.

Some limitations of the current machine learning implementation include:

1. The dataset contains 1,339 records, which limits the amount of training information available.
2. The current model uses only four categorical metadata features.
3. Roast Level and Bean Form are not currently included in the training dataset features.
4. The current test R² score is low, indicating limited predictive performance.
5. Coffee quality is influenced by factors that are not fully represented by the available inputs.
6. The prediction is an estimate based on the training dataset, not a certified professional coffee grading result.

These limitations are considered during ongoing model development.

## 🔮 Future Improvements

Planned improvements include:

- Expanding and validating the training dataset.
- Investigating additional reliable coffee metadata features.
- Improving model generalization and prediction performance.
- Performing detailed residual and error analysis.
- Exploring explainable machine learning techniques.
- Developing a more advanced recommendation engine.
- Improving user-facing explanations of prediction results.
- Supporting additional coffee information and optional image-based features.
- Improving frontend responsiveness and accessibility.

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Submit a pull request.

---

<p align="center">
  <b>BUNORA — Making Coffee Knowledge Accessible to Everyone.</b>
</p>

<p align="center">
  Built with ☕ and Machine Learning.
</p>
