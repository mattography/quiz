# Quiz App

## Overview

The Quiz App is designed to provide an interactive quiz experience. It is built with Next.js and React. Below is an explanation of the key components and how the files and data are connected.

## Project Structure

### Components

- **`components/QuestionCard.tsx`**: This component is responsible for rendering individual quiz questions, including the question text, options, and a submit button.
- **`components/ScoreBoard.tsx`**: Displays the user's current score and progress through the quiz.
- **`components/Timer.tsx`**: A countdown timer for each question to add a time-based challenge.

### Pages

- **`pages/index.tsx`**: The main entry point of the app. It initializes the quiz and displays the first question.
- **`pages/api/questions.ts`**: An API route that serves the quiz questions. It fetches data from a local JSON file or an external API.

### Data

- **`data/questions.json`**: A JSON file containing the quiz questions, options, and correct answers. This file is used by the API route to serve questions to the frontend.

### Styles

- **`styles/`**: Contains CSS modules for styling the components and pages.

## How It Works

1. **Data Flow**: The `pages/api/questions.ts` API route fetches quiz data from `data/questions.json` and serves it to the frontend.
2. **Rendering Questions**: The `QuestionCard` component receives the question data as props and renders the question text and options.
3. **User Interaction**: When a user selects an answer, the app validates the response and updates the score.
4. **State Management**: The app uses React state to manage the current question, score, and timer.
5. **Navigation**: After answering a question, the app navigates to the next question or displays the final score.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the app.