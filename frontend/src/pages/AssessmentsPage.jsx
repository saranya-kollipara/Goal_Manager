import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  Play,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { assessmentService } from '../services/assessmentService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/dateUtils';
import { formatSecondsClock } from '../utils/formatters';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/Toast';

export function AssessmentsPage() {
  const toast = useToast();

  const [topics, setTopics] = useState([]);
  const [history, setHistory] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [error, setError] = useState('');

  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [questionCount, setQuestionCount] = useState('5');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [timerMinutes, setTimerMinutes] = useState('10');
  const [generating, setGenerating] = useState(false);

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [results, setResults] = useState(null);

  const loadData = useCallback(async (signal) => {
    setLoadingInit(true);
    setError('');
    try {
      const [topicsRes, histRes] = await Promise.allSettled([
        assessmentService.getTopics(signal),
        assessmentService.getHistory({}, signal),
      ]);

      if (topicsRes.status === 'fulfilled') {
        const list = Array.isArray(topicsRes.value)
          ? topicsRes.value
          : topicsRes.value?.topics || topicsRes.value?.items || [];
        setTopics(list);
      }
      if (histRes.status === 'fulfilled') {
        const list = Array.isArray(histRes.value)
          ? histRes.value
          : histRes.value?.history || histRes.value?.items || [];
        setHistory(list);
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load assessments.');
      if (msg) setError(msg);
    } finally {
      setLoadingInit(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const submitCurrentQuiz = useCallback(async () => {
    if (!activeQuiz) return;
    const quizId = activeQuiz.id || activeQuiz.assessment_id;
    setSubmitting(true);
    setConfirmSubmitOpen(false);
    try {
      const res = await assessmentService.submitQuiz(quizId, selectedAnswers, elapsedSeconds);
      setResults(res);
      setActiveQuiz(null);
      setSecondsLeft(null);
      toast.success('Assessment submitted and graded.');
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to submit assessment.'));
    } finally {
      setSubmitting(false);
    }
  }, [activeQuiz, selectedAnswers, elapsedSeconds, toast, loadData]);

  useEffect(() => {
    if (!activeQuiz) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          submitCurrentQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeQuiz, submitCurrentQuiz]);

  async function handleGenerateQuiz(e) {
    e.preventDefault();
    const topicValue = (selectedTopic === '__custom__' ? customTopic : selectedTopic).trim();
    if (!topicValue) {
      toast.warning('Please select or enter a topic first.');
      return;
    }

    setGenerating(true);
    setResults(null);
    try {
      const quiz = await assessmentService.generateQuiz({
        topic: topicValue,
        question_count: Number(questionCount),
        difficulty,
        time_limit_minutes: Number(timerMinutes) > 0 ? Number(timerMinutes) : null,
      });

      setActiveQuiz(quiz);
      setCurrentIdx(0);
      setSelectedAnswers({});
      setElapsedSeconds(0);
      const mins = Number(quiz?.time_limit_minutes ?? timerMinutes);
      setSecondsLeft(mins > 0 ? mins * 60 : null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to generate quiz.'));
    } finally {
      setGenerating(false);
    }
  }

  async function handleInspectHistory(item) {
    const id = item.id || item.assessment_id;
    try {
      const res = await assessmentService.getQuizResults(id);
      setActiveQuiz(null);
      setResults(res);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to load assessment details.'));
    }
  }

  const questions = activeQuiz?.questions || [];
  const currentQuestion = questions[currentIdx];
  const currentQId = currentQuestion?.id || currentQuestion?.question_id || currentIdx;
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Diagnostic Verification</span>
          <h1 className="page-header__title">Assessments &amp; Quizzes</h1>
          <p className="page-header__subtitle">
            Generate topic-scoped diagnostic quizzes with optional time limits and review verified explanations after submission.
          </p>
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadData()}>
            Retry
          </Button>
        </div>
      )}

      {activeQuiz && questions.length > 0 ? (
        <section className="surface-paper" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 'var(--space-3)',
              paddingBottom: 'var(--space-4)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <span className="eyebrow">{activeQuiz.topic || 'Diagnostic Quiz'}</span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)' }}>
                Question {currentIdx + 1} of {questions.length}
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              {secondsLeft !== null && (
                <span className={`badge tabular-nums ${secondsLeft <= 60 ? 'badge--danger' : 'badge--forest'}`}>
                  <Clock size={12} /> {formatSecondsClock(secondsLeft)}
                </span>
              )}
              <span className="badge badge--neutral tabular-nums">
                Answered: {answeredCount}/{questions.length}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: 'var(--space-4) 0' }}>
            {questions.map((q, idx) => {
              const qid = q.id || q.question_id || idx;
              const isAnswered = selectedAnswers[qid] !== undefined;
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={qid}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`Go to question ${idx + 1}`}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-xs)',
                    border: isCurrent
                      ? '2px solid var(--color-forest)'
                      : '1px solid var(--border-strong)',
                    backgroundColor: isAnswered ? 'var(--color-forest-soft)' : 'var(--bg-elevated)',
                    color: isAnswered ? 'var(--color-forest)' : 'var(--text-primary)',
                    fontWeight: isCurrent || isAnswered ? 600 : 400,
                    fontSize: 'var(--text-xs)',
                    cursor: 'pointer',
                  }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div style={{ padding: 'var(--space-4) 0' }}>
            <p style={{ fontSize: 'var(--text-lg)', fontWeight: 500, marginBottom: 'var(--space-4)' }}>
              {currentQuestion.prompt || currentQuestion.question_text || currentQuestion.question}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {(currentQuestion.options || []).map((opt, oIdx) => {
                const optionValue = typeof opt === 'string' ? opt : opt.id ?? opt.value ?? opt.label;
                const optionLabel = typeof opt === 'string' ? opt : opt.text || opt.label;
                const isSelected = selectedAnswers[currentQId] === optionValue;

                return (
                  <label
                    key={oIdx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-3) var(--space-4)',
                      borderRadius: 'var(--radius-sm)',
                      border: isSelected
                        ? '1.5px solid var(--color-forest)'
                        : '1px solid var(--border-hairline)',
                      backgroundColor: isSelected ? 'var(--color-forest-soft)' : 'var(--bg-elevated)',
                      cursor: 'pointer',
                      fontSize: 'var(--text-sm)',
                    }}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQId}`}
                      checked={isSelected}
                      onChange={() =>
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [currentQId]: optionValue,
                        }))
                      }
                      style={{ marginTop: 3 }}
                    />
                    <span>{optionLabel}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 'var(--space-3)',
              paddingTop: 'var(--space-4)',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <Button
              variant="secondary"
              disabled={currentIdx === 0}
              icon={<ChevronLeft size={15} />}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              Previous
            </Button>

            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              {currentIdx < questions.length - 1 ? (
                <Button
                  variant="primary"
                  icon={<ChevronRight size={15} />}
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Next Question
                </Button>
              ) : (
                <Button variant="accent" loading={submitting} onClick={() => setConfirmSubmitOpen(true)}>
                  Submit Assessment
                </Button>
              )}
            </div>
          </div>

          <ConfirmDialog
            isOpen={confirmSubmitOpen}
            onClose={() => setConfirmSubmitOpen(false)}
            onConfirm={submitCurrentQuiz}
            loading={submitting}
            variant="primary"
            title="Submit Assessment?"
            message={`You have answered ${answeredCount} of ${questions.length} questions. Once submitted, answers are graded and explanations become visible.`}
            confirmLabel="Submit for Grading"
          />
        </section>
      ) : null}

      {results && (
        <section className="surface-paper" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 'var(--space-4)',
              paddingBottom: 'var(--space-4)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <span className="eyebrow">Graded Report</span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', marginTop: 2 }}>
                Score: <span className="tabular-nums">{results.score_percentage ?? results.score ?? 0}%</span>
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
                {results.correct_count ?? 0} of {results.total_questions ?? (results.questions || []).length} correct
                {results.topic ? ` · Topic: ${results.topic}` : ''}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setResults(null)}>
              Close Report
            </Button>
          </div>

          {Array.isArray(results.topic_breakdown) && results.topic_breakdown.length > 0 && (
            <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {results.topic_breakdown.map((tb, idx) => (
                <div key={idx} className="surface-inset" style={{ padding: '8px 14px', fontSize: 'var(--text-xs)' }}>
                  <strong>{tb.topic}:</strong> {tb.score}%
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {(results.questions || results.review || []).map((item, idx) => (
              <article
                key={item.id || idx}
                style={{
                  padding: 'var(--space-4)',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  {item.is_correct ? (
                    <CheckCircle2 size={16} color="var(--color-forest)" />
                  ) : (
                    <XCircle size={16} color="var(--status-danger)" />
                  )}
                  <strong style={{ fontSize: 'var(--text-sm)' }}>Question {idx + 1}</strong>
                </div>
                <p style={{ fontSize: 'var(--text-sm)', marginBottom: 8 }}>{item.prompt || item.question}</p>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                  <span>
                    Your answer: <strong>{item.user_answer ?? 'Unanswered'}</strong>
                  </span>
                  <span>
                    Correct answer: <strong style={{ color: 'var(--color-forest)' }}>{item.correct_answer}</strong>
                  </span>
                </div>
                {item.explanation && (
                  <p
                    style={{
                      marginTop: 8,
                      paddingTop: 8,
                      borderTop: '1px solid var(--border-hairline)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong>Explanation:</strong> {item.explanation}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {!activeQuiz && (
        <div className="editorial-split">
          <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
            <h2 className="section-heading" style={{ marginBottom: 'var(--space-4)' }}>
              Configure New Assessment
            </h2>
            {loadingInit ? (
              <Loader label="Loading assessment topics..." />
            ) : (
              <form onSubmit={handleGenerateQuiz} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <Input
                  label="Subject topic"
                  as="select"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  required
                >
                  <option value="">Select a topic...</option>
                  {topics.map((t, idx) => {
                    const label = typeof t === 'string' ? t : t.name || t.title;
                    return (
                      <option key={idx} value={label}>
                        {label}
                      </option>
                    );
                  })}
                  <option value="__custom__">Custom topic...</option>
                </Input>

                {selectedTopic === '__custom__' && (
                  <Input
                    label="Enter custom topic"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="e.g. Dynamic Programming & Memoization"
                    required
                  />
                )}

                <div className="grid-3">
                  <Input
                    label="Questions"
                    as="select"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(e.target.value)}
                  >
                    <option value="5">5 Questions</option>
                    <option value="10">10 Questions</option>
                    <option value="15">15 Questions</option>
                    <option value="20">20 Questions</option>
                  </Input>

                  <Input
                    label="Difficulty"
                    as="select"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </Input>

                  <Input
                    label="Timer"
                    as="select"
                    value={timerMinutes}
                    onChange={(e) => setTimerMinutes(e.target.value)}
                  >
                    <option value="0">Untimed</option>
                    <option value="5">5 minutes</option>
                    <option value="10">10 minutes</option>
                    <option value="15">15 minutes</option>
                    <option value="25">25 minutes</option>
                  </Input>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  <AlertCircle size={14} />
                  Correct answers remain sealed on the server until submission.
                </div>

                <Button type="submit" variant="primary" loading={generating} icon={<Play size={15} />}>
                  Generate &amp; Start Quiz
                </Button>
              </form>
            )}
          </section>

          <section>
            <h2 className="section-heading" style={{ marginBottom: 'var(--space-4)' }}>
              Assessment History
            </h2>

            {history.length === 0 ? (
              <div className="state-panel">
                <div className="state-panel__icon">
                  <FileCheck2 size={20} />
                </div>
                <h3 className="state-panel__title">No completed assessments</h3>
                <p className="state-panel__body">
                  Your past quiz scores and detailed review sheets will appear here once submitted.
                </p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>Topic</th>
                      <th>Score</th>
                      <th>Date</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td style={{ fontWeight: 500 }}>{item.topic}</td>
                        <td className="tabular-nums">
                          <span className="badge badge--forest">
                            {item.score_percentage ?? item.score ?? 0}%
                          </span>
                        </td>
                        <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                          {formatDateTime(item.submitted_at || item.created_at)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Button variant="ghost" size="sm" onClick={() => handleInspectHistory(item)}>
                            Review
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AssessmentsPage;
