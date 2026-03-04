"use client";

import React, { useEffect, useRef, useState } from "react";
import ScoreMessage from "./ScoreMessage";
import Button from "./Button";

type AnswerType = { value: string; correct: boolean };
type QuestionType = { question: string; answers: AnswerType[] };

const getData = async (): Promise<QuestionType[]> => {
  const response = await fetch("/questions.json");
  if (!response.ok) throw new Error("Failed to load questions.json");
  return response.json();
};

function Countdown({
  seconds,
  onExpired,
}: {
  seconds: number;
  onExpired: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (timeLeft > 0) return;

    if (intervalRef.current) window.clearInterval(intervalRef.current);
    onExpired();
  }, [timeLeft, onExpired]);

  return (
    <div className="countdown-wrapper">
      <label
        htmlFor="time-left"
        className={`${timeLeft < 2 ? "fade-out-top" : ""} ${
          timeLeft === 15 ? "fade-in-top" : ""
        }`}
      >
        {timeLeft} second{timeLeft < 2 ? "" : "s"} remaining{" "}
      </label>
      <progress id="time-left" value={timeLeft} max={seconds}>
        {timeLeft}
      </progress>
    </div>
  );
}

function Answer({
  value,
  isCorrectValue,
  checked,
  disabled,
  onChange,
}: {
  value: string;
  isCorrectValue: boolean;
  checked: boolean;
  disabled: boolean;
  onChange: (value: string, isCorrect: boolean) => void;
}) {
  const handleChange = () => onChange(value, isCorrectValue);

  return (
    <li>
      <label aria-labelledby={`${value}_${isCorrectValue}`}>
        <input
          type="radio"
          name="answer_group"
          className="answer"
          id={`${value}_${isCorrectValue}`}
          value={value}
          onChange={handleChange}
          checked={checked}
          disabled={disabled}
        />
        {value}
      </label>
    </li>
  );
}

function Starter({ isEnd, onClick }: { isEnd: boolean; onClick: () => void }) {
  return (
    <Button onClick={onClick} label={isEnd ? "Restart" : "Start"}/>
  );
}

function Quiz({
  question,
  children,
}: {
  question: string;
  children: React.ReactNode;
}) {
  return (
    <div className="quiz-questions">
      <p
        className="question"
        id="questions"
        dangerouslySetInnerHTML={{ __html: question }}
      />
      <ul className="answers" role="radiogroup" aria-labelledby="questions">
        {children}
      </ul>
    </div>
  );
}

export default function QuizApp() {
  const [points, setPoints] = useState<number | null>(null);
  const [counter, setCounter] = useState<number | null>(null);
  const [question, setQuestions] = useState<QuestionType[] | null>(null);
  const [isStarted, setStart] = useState(false);

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);

  const [hasAnswered, setHasAnswered] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isEnd, setEnd] = useState(false);
  const [topScores, setTopScores] = useState<Array<{ date: string; score: number }>>(
    []
  );

  const [showError, setShowError] = useState(false);

  useEffect(() => {
    getData()
      .then(setQuestions)
      .catch((e) => {
        console.error(e);
        setQuestions([]);
      });
  }, []);

  const handleCheckedAnswerChange = (value: string, correct: boolean) => {
    setSelectedAnswer(value);
    setIsCorrect(correct);
    setHasAnswered(true);
  };

  const toggleShowAnswer = () => setShowAnswer((s) => !s);

  const handleStart = () => {
    setCounter(0);
    setPoints(0);
    setStart(true);
    setEnd(false);
    setSelectedAnswer(null);
    setIsCorrect(false);
    setHasAnswered(false);
    setShowAnswer(false);
    setShowError(false);
  };

  const nextQuestion = () => {
    if (!question || counter === null || points === null) return;

    const updatedPoints = isCorrect ? points + 1 : points;
    setPoints(updatedPoints);

    const next = counter + 1;

    if (counter < question.length - 1) {
      setCounter(next);
    } else {
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, "0");
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const yyyy = today.getFullYear();
      let hours = today.getHours();
      const AmOrPm = hours >= 12 ? "pm" : "am";
      hours = hours % 12 || 12;
      const minutes = String(today.getMinutes());
      const minutesFixed = Number(minutes) < 10 ? "0" + minutes : minutes;
      const finalTime = hours + ":" + minutesFixed + " " + AmOrPm;
      const date = mm + "/" + dd + "/" + yyyy + " at " + finalTime;

      setEnd(true);
      setStart(false);
      setCounter(0);
      setTopScores((prev) => [...prev, { date, score: updatedPoints }]);
    }

    setSelectedAnswer(null);
    setIsCorrect(false);
    setShowAnswer(false);
    setShowError(false);
    setHasAnswered(false);
  };

  const handleAnswer = () => {
    if (selectedAnswer === null) {
      setShowError(true);
      return;
    }
    nextQuestion();
  };

  if (!question) {
    return (
      <div className="Quiz" style={{ backgroundColor: "rgba(255,255,255,.5)" }}>
        <p>Loading…</p>
      </div>
    );
  }

  if (question.length === 0) {
    return (
      <div className="Quiz" style={{ backgroundColor: "rgba(255,255,255,.5)" }}>
        <p>No questions found. Check <code>public/questions.json</code>.</p>
      </div>
    );
  }

  const safeCounter = counter ?? 0;
  const safePoints = points ?? 0;

  const best =
    topScores.length > 0
      ? topScores.reduce((max, obj) => (max.score > obj.score ? max : obj))
      : null;

  return (
    <div className="Quiz slide-top" style={{ backgroundColor: "rgba(255,255,255,.5)" }}>
      {!isStarted && !isEnd && (
        <div className="quiz-intro">
          <div className="start-intro-wrapper">
            <h1 className="name">Quiz App</h1>
            <Starter isEnd={false} onClick={handleStart} />
          </div>
        </div>
      )}

      {isStarted && (
        <div className={`quick-wrapper ${selectedAnswer === null ? "fade-in-left" : ""}`}>
          {selectedAnswer === null && (
            <Countdown key={safeCounter} seconds={15} onExpired={nextQuestion} />
          )}

          {showError && selectedAnswer === null && (
            <div className="notification shake-horizontal">
              <p>Please select an answer to continue</p>
            </div>
          )}

          <div className="status-details">
            <h3>
              Question {safeCounter + 1} of {question.length}.
            </h3>
            <h3>Score: {safePoints}</h3>
          </div>

          <Quiz question={question[safeCounter].question}>
            <ul>
              {question[safeCounter].answers.map((a) => (
                <Answer
                  key={`${a.value}_${a.correct}`}
                  value={a.value}
                  isCorrectValue={a.correct}
                  checked={a.value === selectedAnswer}
                  disabled={selectedAnswer !== null}
                  onChange={handleCheckedAnswerChange}
                />
              ))}
            </ul>
          </Quiz>

          <div className="answer-controls">
            <div className="answer-buttons">
              <Button onClick={handleAnswer} label={selectedAnswer === null ? "Select an answer" : "Next question"}/>
            </div>
          </div>

          {hasAnswered && (
            <div className="answer-controls">
              <div className="answer-buttons">
                {selectedAnswer && (
                  <span onClick={toggleShowAnswer}>
                    See answer{" "}
                    <div className="answer-message">
                      {showAnswer &&
                        (isCorrect ? (
                          <p style={{ color: "#1D672C" }} role="alert" aria-hidden={!showAnswer}>
                            You got it right!
                          </p>
                        ) : (
                          <p style={{ color: "#9D2A6B" }} role="alert" aria-hidden={!showAnswer}>
                            Sorry, that&apos;s incorrect.
                          </p>
                        ))}
                    </div>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {isEnd && (
        <div className="results-container">
          <ScoreMessage score={safePoints} question={question} />
          {best && (
            <p>
              Your best score so far was {best.score} out of {question.length} questions which you got on{" "}
              {best.date}.
            </p>
          )}
          <div style={{ marginTop: 16 }}>
            <Starter isEnd={true} onClick={handleStart} />
          </div>
        </div>
      )}
    </div>
  );
}