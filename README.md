
# ⚽ MatchPulse — Football Match Predictor & Analytics

MatchPulse is an interactive football analytics web application that uses Machine Learning to predict football match outcomes and analyze historical team performance.

The project combines a Python-based Machine Learning model with a modern web interface developed using HTML, CSS, JavaScript, and Flask.

MatchPulse focuses on five major European football leagues and provides predictions, team comparisons, interactive visualizations, favorite clubs, and prediction history.

The website features a modern, UEFA-inspired interface with a blue-themed design, responsive layouts, and interactive components.

> **Project Status:** Sprint 04 Completed — Sprint 05 Planned

---

## 1. Project Overview

### Project Name
MatchPulse — Football Match Predictor & Analytics

### Project Type
Web Engineering Semester Project

### Technologies
- HTML5
- CSS3
- JavaScript (ES6+)
- Python
- Flask
- Pandas
- NumPy
- Scikit-learn
- Joblib
- Git & GitHub

### Project Objective

The objective of MatchPulse is to develop an interactive football analytics platform that allows users to:

1. Predict football match outcomes using a trained Machine Learning model.
2. Compare historical performance statistics of different clubs.
3. Explore teams from major European football leagues.
4. Visualize prediction probabilities and team statistics.
5. Save favorite football clubs.
6. Store and manage previous match predictions.
7. Export prediction history as CSV files.

The project also demonstrates practical applications of modern JavaScript concepts, including DOM manipulation, ES6 modules, event handling, asynchronous programming, classes, array methods, and browser storage.

---

## 2. Supported European Leagues

MatchPulse uses historical football data from five European leagues:

| League | Country |
|--------|---------|
| Premier League | England |
| La Liga | Spain |
| Serie A | Italy |
| Bundesliga | Germany |
| Ligue 1 | France |

The historical dataset contains approximately 146 football clubs.

The model's historical data extends through May 2021.

**Important:** MatchPulse is a historical Machine Learning demonstration. It does not currently retrieve live fixtures, current-season statistics, or real-time match results.

---

## 3. Machine Learning Model

MatchPulse integrates an independently trained football match prediction model.

### Selected Algorithm

**Logistic Regression**

The classifier predicts three possible outcomes:

| Code | Outcome |
|------|---------|
| W | Home Team Win |
| D | Draw |
| L | Away Team Win |

### Historical Features

The model uses 32 historical features derived from previous team performances.

These features include:

- Average goals scored
- Average goals conceded
- Expected goals (xG)
- Shots
- Shots on target
- Corners
- Fouls
- Yellow cards
- Red cards
- Recent form
- Historical home win rate
- Historical away win rate
- Other historical team-performance measurements

The same feature-generation logic used in the original Machine Learning project is integrated into the website backend.

### Model Processing

The saved model uses a Scikit-learn pipeline containing:

1. SimpleImputer
2. StandardScaler
3. LogisticRegression

The trained model is loaded from a Joblib file.

No model retraining is performed when a user requests a prediction.

### Model Evaluation

The selected model produced the following results:

| Metric | Result |
|--------|--------|
| Historical Test Accuracy | 50.75% |
| Historical Test Macro F1 | 0.4803 |
| Historical Test Matches | 2,327 |
| External 2021/22 Sample Accuracy | 52.0% |
| External Evaluation Matches | 100 |

The external evaluation used selected matches from the five European leagues.

**Note:** The estimated probabilities are not calibrated, and predictions should not be treated as guaranteed results or reliable forecasts for current matches.

---

## 4. Completed Website Features

### 4.1 Match Prediction

Users can select two football clubs:

- Home Team
- Away Team

The frontend sends both team IDs to the Flask backend.

The backend generates historical features and passes them to the trained Machine Learning model.

The website displays:

- Selected teams
- Predicted match outcome
- Home win estimate
- Draw estimate
- Away win estimate
- Visual probability bars
- Historical data information

The application rejects invalid selections, including choosing the same club for both teams.

### 4.2 Searchable Team Selection

The application provides searchable club selectors.

Features include:

- Search clubs by name
- Browse the complete available team list
- Scroll through all returned clubs
- Real-time filtering
- Favorite clubs displayed first
- Keyboard navigation
- Selection using Enter
- Team initials displayed dynamically

The available clubs are retrieved from the Flask backend instead of being hardcoded into JavaScript.

### 4.3 Historical Team Comparison

Users can compare two selected football clubs based on historical performance.

Available comparison metrics include:

- Average goals scored
- Average goals conceded
- Average expected goals
- Average shots
- Average shots on target
- Average corners
- Points from the last five matches
- Historical home win percentage
- Historical away win percentage

The comparison interface displays:

- Team summary cards
- Number of historical matches analyzed
- Recent form points
- Historical averages
- Interactive comparison bars

Users can switch between metrics without reloading the webpage.

The comparison uses actual historical team records.

It is not a direct head-to-head match history.

### 4.4 European League Explorer

The homepage includes interactive cards for five major European leagues.

Features include:

- Horizontal league carousel
- Left and right navigation controls
- League selection
- Dynamic league descriptions
- Active league highlighting
- Last selected league saved in localStorage

Currently, league selection changes the displayed league information. League-specific dataset filtering is planned for future development.

### 4.5 Favorite Football Clubs

Users can save frequently selected clubs.

Features include:

- Add clubs to favorites
- Remove clubs from favorites
- View saved favorite clubs
- Quickly select a favorite as Home Team
- Quickly select a favorite as Away Team
- Favorite clubs prioritized in search results
- Persistent browser storage

Favorites are stored using JavaScript localStorage.

Up to 50 favorite clubs can be stored.

### 4.6 Prediction History

Every successful match prediction can be saved automatically.

Saved information includes:

- Home team
- Away team
- Predicted result
- Home win estimate
- Draw estimate
- Away win estimate
- Prediction date and time
- Model name
- Historical data cutoff date

Prediction history features include:

- View previous predictions
- Search prediction history
- Restore teams from an old prediction
- Delete individual records
- Clear complete prediction history
- Export history to CSV

Up to 100 recent predictions are retained in browser storage.

Replaying a prediction restores the teams. Users can then request a new prediction.

### 4.7 Personal Clubhouse

The My Clubhouse section provides a personal workspace containing:

- Favorite football clubs
- Saved prediction history
- Number of predictions
- Number of unique clubs used
- Most frequently predicted outcome
- Search and management controls

This information is calculated and displayed dynamically using JavaScript.

### 4.8 Responsive User Interface

MatchPulse uses a football-inspired visual design.

Design features include:

- Blue and indigo gradients
- Dark-themed analytics panels
- Interactive cards
- Football graphics
- Responsive navigation
- Horizontal league cards
- Smooth scrolling
- Hover effects
- Interactive progress bars
- Status notifications
- Mobile-friendly layouts

The interface is inspired by modern European football websites while maintaining original MatchPulse branding.

### 4.9 Backend Connection Status

The website provides a backend connection indicator.

It uses JavaScript Fetch API to communicate with Flask.

Possible states include:

- Checking
- Connected
- Disconnected

The website displays whether the Flask server and ML model are available.

Network failures are handled using JavaScript error handling and request timeouts.

---

## 5. JavaScript Concepts Implemented

MatchPulse uses concepts covered in the Web Engineering JavaScript lectures.

### JavaScript Fundamentals

- Variables using let and const
- Strings, numbers, arrays, and objects
- Conditional statements
- Loops
- Functions
- Arrow functions
- Function parameters and return values

### Array Methods

- forEach()
- map()
- filter()
- find()
- reduce()
- some()
- includes()
- sort()
- slice()
- flatMap()

### DOM Manipulation

- querySelector()
- querySelectorAll()
- createElement()
- appendChild()
- append()
- replaceChildren()
- textContent
- classList
- style manipulation
- Dynamically generated HTML elements

### JavaScript Events

- click
- input
- change
- focus
- keydown
- pointerdown
- addEventListener()

### Modern JavaScript (ES6+)

- Arrow functions
- Template literals
- Classes and constructors
- Import and export
- JavaScript modules
- Object destructuring
- Array destructuring
- Spread syntax
- Optional chaining
- Nullish coalescing
- Set objects

### Asynchronous JavaScript

- Fetch API
- Promises
- async functions
- await
- try...catch...finally
- AbortController
- Request timeout handling
- JSON processing

### Browser Storage

- localStorage
- JSON.stringify()
- JSON.parse()
- Persistent client-side preferences
- Saved favorite teams
- Saved prediction history

### Additional Browser APIs

- Blob
- URL.createObjectURL()
- CSV download generation
- Browser confirmation dialogs
- Event dispatching
- Scroll APIs

These concepts are integrated into real application functionality rather than separate demonstration pages.

---

## 6. Project Architecture

MatchPulse follows a modular frontend and backend architecture.

### Frontend

The frontend is responsible for:

- Rendering the interface
- Handling user interactions
- Searching teams
- Displaying predictions
- Rendering charts
- Managing favorites
- Managing prediction history
- Communicating with Flask

### Backend

The backend is responsible for:

- Loading historical datasets
- Loading the trained ML model
- Reconstructing historical team records
- Generating model features
- Validating team IDs
- Predicting match outcomes
- Calculating team comparison statistics
- Returning JSON responses

### Application Workflow

```text
User
 |
 v
MatchPulse Web Interface
 |
 v
JavaScript Event Handler
 |
 v
Fetch API / HTTP Request
 |
 v
Flask Backend
 |
 +---- Historical Team Data
 |
 +---- Feature Engineering
 |
 +---- Saved ML Model
 |
 v
Prediction / Statistics
 |
 v
JSON Response
 |
 v
JavaScript DOM Updates
 |
 v
Results Displayed to User
```

The frontend and backend are maintained in separate folders within the same project.

---

## 7. Project Folder Structure

```text
MatchPulse/
|
|-- backend/
|   |-- __init__.py
|   |-- app.py
|   |-- prediction_service.py
|   |
|   |-- ml/
|       |-- __init__.py
|       |-- feature_engineering.py
|       |-- feature_generator.py
|       |
|       |-- models/
|       |   |-- final_football_predictor.joblib
|       |
|       |-- data/
|           |-- teams_cleaned.csv
|           |-- teamsStats_cleaned.csv
|
|-- frontend/
|   |-- index.html
|   |
|   |-- css/
|   |   |-- style.css
|   |
|   |-- js/
|       |-- main.js
|       |-- api.js
|       |-- charts.js
|       |-- teamComparison.js
|       |-- teamSearch.js
|       |-- storage.js
|       |-- favorites.js
|       |-- predictionHistory.js
|
|-- requirements.txt
|-- .gitignore
|-- README.md
```

### Important Files

| File | Purpose |
|------|---------|
| app.py | Flask server and API routes |
| prediction_service.py | Model inference and team statistics |
| feature_engineering.py | Historical feature processing |
| feature_generator.py | Generates ML model input features |
| final_football_predictor.joblib | Saved trained ML model |
| index.html | Main website structure |
| style.css | Complete website styling |
| main.js | Main application controller |
| api.js | HTTP requests to Flask |
| charts.js | Interactive comparison charts |
| teamComparison.js | Team comparison functionality |
| teamSearch.js | Searchable team selectors |
| storage.js | Browser storage management |
| favorites.js | Favorite club management |
| predictionHistory.js | Saved predictions and CSV export |

---

## 8. Flask API Endpoints

The frontend communicates with Flask using the following API endpoints.

### GET /

Serves the MatchPulse homepage.

### GET /api/health

Checks whether the Flask backend and ML model are available.

Example response:

```json
{
  "status": "success",
  "message": "MatchPulse backend connected",
  "ml_model_connected": true,
  "teams_available": 146
}
```

### GET /api/teams

Returns available historical football clubs.

Example response structure:

```json
{
  "teams": [
    {
      "id": 1,
      "name": "Example Club"
    }
  ]
}
```

### POST /api/predict

Generates a Machine Learning prediction.

Example request:

```json
{
  "home_team_id": 1,
  "away_team_id": 2
}
```

The IDs must correspond to actual clubs returned by `/api/teams`.

The response contains:

- Home team
- Away team
- Predicted outcome
- Outcome probabilities
- Model name
- Historical data date

### GET /api/compare

Returns historical statistics for two selected clubs.

Example:

```text
/api/compare?home_id=1&away_id=2
```

The response contains both team summaries and historical comparison metrics.

---

## 9. Installation and Setup

### Prerequisites

Install:

- Python
- pip
- Visual Studio Code (recommended)
- Git (optional)

### Step 1: Open the Project

Open the MatchPulse project folder in VS Code.

### Step 2: Create a Virtual Environment

From the project root, run:

```powershell
python -m venv .venv
```

### Step 3: Install Dependencies

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Required Python libraries include:

```text
Flask
pandas
numpy
scikit-learn
joblib
```

The saved model should be loaded with compatible versions of the libraries used during training.

### Step 4: Verify ML Files

Make sure the following files exist:

```text
backend/ml/models/final_football_predictor.joblib

backend/ml/data/teams_cleaned.csv

backend/ml/data/teamsStats_cleaned.csv
```

Only load a model file from a trusted source.

### Step 5: Start Flask

Using the virtual environment:

```powershell
.\.venv\Scripts\python.exe -m backend.app
```

Or, if dependencies are installed in the active Python environment:

```powershell
python -m backend.app
```

### Step 6: Open the Website

Visit:

```text
http://127.0.0.1:5000
```

### Step 7: Verify Backend

Open:

```text
http://127.0.0.1:5000/api/health
```

A successful JSON response confirms the server is accessible.

**Note:** Do not open `index.html` directly or through a separate Live Server. The website should be accessed through Flask so its API requests reach the correct backend.

---

## 10. Current Development Progress

### Sprint 01 — Project Foundation & UI

**Status: Completed**

Implemented:

- Independent website folder
- Flask server
- Frontend/backend connection
- Initial homepage
- UEFA-inspired redesign
- Responsive navigation
- European league carousel
- Backend connection indicator

### Sprint 02 — Machine Learning Integration

**Status: Completed**

Implemented:

- Trained ML model integration
- Historical dataset loading
- Feature-generation pipeline
- Team listing API
- Prediction API
- Real match predictions
- Outcome probability visualization
- Input validation
- Model connection status

### Sprint 03 — Team Comparison

**Status: Completed**

Implemented:

- Team comparison API
- Historical statistics calculation
- Comparison cards
- Interactive statistical charts
- Dynamic metric selection
- JavaScript chart module
- Historical comparison validation

### Sprint 04 — Advanced JavaScript Features

**Status: Completed**

Implemented:

- Searchable team selectors
- Browsing all available clubs
- Favorite team management
- localStorage integration
- Prediction history
- Searchable saved predictions
- Replay previous team selections
- Delete prediction records
- Clear saved history
- CSV export
- History summary statistics
- Modular JavaScript architecture

---

## 11. Planned Features

### Sprint 05 — Advanced Analytics Dashboard

Planned improvements:

- Detailed model performance dashboard
- Confusion matrix visualization
- Precision, Recall and F1-score charts
- Historical evaluation analysis
- Performance comparison across leagues
- Interactive analytics controls
- Explanation of ML predictions

### Sprint 06 — Final Improvements & Testing

Planned improvements:

- Additional UI polish
- Better loading and error states
- Mobile responsiveness testing
- Frontend and backend integration tests
- Performance optimization
- Accessibility improvements
- Final code cleanup
- Project documentation
- Presentation and demonstration preparation

These features are planned and have not yet been implemented.

---

## 12. Known Limitations

1. The historical dataset ends in May 2021.
2. The website does not provide live football scores or current fixtures.
3. Predictions do not include current injuries, transfers, or recent-season form.
4. Model output probabilities are not calibrated.
5. The classifier has limited predictive accuracy.
6. Team comparison uses historical averages rather than live statistics.
7. Favorites and prediction history are stored locally in the browser.
8. Clearing browser storage can remove saved favorites and history.
9. User accounts and cloud synchronization are not implemented.
10. League cards currently provide navigation and presentation rather than league-specific filtering.

MatchPulse is intended for educational purposes, historical analysis, and demonstration of Machine Learning integration with web technologies.

---

## 13. What Makes MatchPulse Different?

MatchPulse combines Web Engineering concepts with a real Machine Learning application.

Its main strengths include:

- Integration of a real trained model
- No hardcoded prediction outcomes
- Historical feature engineering
- Interactive team selection
- Dynamic team comparison
- Modular JavaScript architecture
- Browser-based persistent data
- Responsive football-inspired design
- Interactive data visualization
- Real backend API communication

The project demonstrates how frontend development, asynchronous JavaScript, Python backend programming, and Machine Learning can work together in one application.

---

## 14. Version History

| Version | Sprint | Description |
|---------|--------|-------------|
| v0.1 | Sprint 01 | Flask foundation and initial UI |
| v0.2 | Sprint 01 | Football-inspired UI redesign |
| v0.3 | Sprint 02 | Real ML prediction integration |
| v0.4 | Sprint 03 | Historical team comparison |
| v0.5 | Sprint 04 | Search, favorites, history and CSV export |

**Current Development Version: v0.5**

---

## 15. Project Status

MatchPulse has completed its core prediction functionality and its major interactive frontend features.

The system currently supports:

- Real ML predictions
- Historical team comparisons
- Dynamic statistical visualizations
- Searchable football club selection
- Favorite clubs
- Prediction history
- CSV export
- Flask API integration
- Responsive website design

The next development milestone is the Advanced Analytics Dashboard.

---

## 16. Acknowledgment

This project was developed as part of university coursework, combining concepts from Web Engineering and Machine Learning.

The application demonstrates practical use of HTML, CSS, JavaScript, Flask, and Scikit-learn in a football analytics system.

---

**MatchPulse — Beyond the Score. Understand the Game.**
