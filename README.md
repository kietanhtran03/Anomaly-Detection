# Anomaly Detection System

A comprehensive application for detecting anomalies in rubber manufacturing data using the Isolation Forest algorithm.

## Features

- Upload Excel files with manufacturing data
- Analyze data using the Isolation Forest algorithm
- Visualize data and anomalies through charts and graphs
- Track analysis history and results
- Export analyzed data with anomaly classifications

## Tech Stack

- **Frontend**: React with TypeScript, Tailwind CSS
- **Backend**: FastAPI (Python)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Data Analysis**: scikit-learn (Isolation Forest)

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- Python 3.9+
- Supabase account

### Installation

1. Clone the repository:
   ```
   git clone 
   cd anomaly-detection-system
   ```

2. Install frontend dependencies:
   ```
   npm install
   ```

3. Set up the backend:
   ```
   cd api
   pip install -r requirements.txt
   ```

4. Create a `.env` file based on `.env.example` and fill in your Supabase credentials.

### Development

1. Start the frontend development server:
   ```
   npm run dev
   ```

2. Start the backend API server:
   ```
   cd api
   uvicorn main:app --reload --port 8000
   ```

## Deployment

### Frontend

Build the frontend:
```
npm run build
```

### Backend

Deploy the FastAPI application using your preferred hosting solution.

