'use client';

import { useState, useEffect, use } from 'react';
import Navbar from '../../../components/Navbar';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { quizAPI } from '../../../services/api';

export default function QuizPage({ params }) {
  const resolvedParams = use(params);
  const [quiz, setQuiz] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const data = await quizAPI.getByCourse(resolvedParams.id);
        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(-1));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [resolvedParams.id]);

  const handleSelectAnswer = (qIndex, aIndex) => {
    if (submitted) return;
    const newAnswers = [...answers];
    newAnswers[qIndex] = aIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    try {
      const data = await quizAPI.submit(quiz._id, answers);
      setResult(data);
      setSubmitted(true);
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <Navbar />
        <div className="page-container">
          <div className="loading-spinner"><div className="spinner"></div></div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!quiz) {
    return (
      <ProtectedRoute>
        <Navbar />
        <div className="page-container">
          <div className="page-content">
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <h3>No quiz available for this course</h3>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (submitted && result) {
    return (
      <ProtectedRoute>
        <Navbar />
        <div className="page-container">
          <div className="page-content">
            <div className="quiz-container animate-in">
              <div className="quiz-result card">
                <div className={`result-score ${result.passed ? 'result-pass' : 'result-fail'}`}>
                  {result.score}%
                </div>
                <h2 style={{ marginTop: 12, marginBottom: 8 }}>
                  {result.passed ? 'Congratulations!' : 'Not quite!'}
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                  You got {result.correctCount} out of {result.totalQuestions} questions correct.
                  {!result.passed && " Review the material and try again."}
                </p>

                <div style={{ textAlign: 'left', marginTop: 24 }}>
                  {quiz.questions.map((q, i) => (
                    <div key={i} className="question-card">
                      <div className="question-number">Question {i + 1}</div>
                      <div className="question-text">{q.question}</div>
                      <div className="options-list">
                        {q.options.map((opt, j) => (
                          <div
                            key={j}
                            className={`option-btn ${
                              j === q.correctAnswer ? 'correct' :
                              j === answers[i] && j !== q.correctAnswer ? 'incorrect' : ''
                            }`}
                          >
                            <span className="option-letter">
                              {String.fromCharCode(65 + j)}
                            </span>
                            {opt}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const question = quiz.questions[currentQ];

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="page-container">
        <div className="page-content">
          <div className="quiz-container animate-in">
            <div className="quiz-header">
              <h1 className="page-title">{quiz.title}</h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                {quiz.questions.length} questions | Pass: {quiz.passingScore}%
              </p>
            </div>

            <div className="quiz-progress">
              <div className="progress-bar" style={{ flex: 1 }}>
                <div className="progress-bar-fill" style={{ width: `${((currentQ + 1) / quiz.questions.length) * 100}%` }}></div>
              </div>
              <span>{currentQ + 1} / {quiz.questions.length}</span>
            </div>

            <div className="question-card">
              <div className="question-number">Question {currentQ + 1}</div>
              <div className="question-text">{question.question}</div>
              <div className="options-list">
                {question.options.map((opt, j) => (
                  <button
                    key={j}
                    className={`option-btn ${answers[currentQ] === j ? 'selected' : ''}`}
                    onClick={() => handleSelectAnswer(currentQ, j)}
                  >
                    <span className="option-letter">
                      {String.fromCharCode(65 + j)}
                    </span>
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
              <button
                className="btn btn-secondary"
                onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
                disabled={currentQ === 0}
              >
                Previous
              </button>

              {currentQ < quiz.questions.length - 1 ? (
                <button
                  className="btn btn-primary"
                  onClick={() => setCurrentQ(currentQ + 1)}
                  disabled={answers[currentQ] === -1}
                >
                  Next
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={answers.includes(-1)}
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
