import React, { useState, useEffect, useRef } from "react";

// Data for games and quiz
const foodItems = [
  { id: 1, name: "Apple", healthy: true, icon: "🍎" },
  { id: 2, name: "Burger", healthy: false, icon: "🍔" },
  { id: 3, name: "Broccoli", healthy: true, icon: "🥦" },
  { id: 4, name: "Soda", healthy: false, icon: "🥤" },
  { id: 5, name: "Carrot", healthy: true, icon: "🥕" },
  { id: 6, name: "Candy", healthy: false, icon: "🍬" },
];

const riskyBehaviors = [
  { id: 1, action: "Touch face without washing", correct: "wash" },
  { id: 2, action: "Going out without mask", correct: "mask" },
  { id: 3, action: "Coughing openly", correct: "mask" },
  { id: 4, action: "After using toilet", correct: "wash" },
];

const quizQuestions = [
  {
    id: 1,
    question: "Which of these prevents disease spread?",
    options: ["Washing hands", "Eating candy", "Sleeping late", "Watching TV"],
    answer: 0,
  },
  {
    id: 2,
    question: "Vaccines help protect against:",
    options: ["Viruses", "Sunburn", "Broken bones", "Cold weather"],
    answer: 0,
  },
  {
    id: 3,
    question: "Which food is healthy?",
    options: ["Burger", "Apple", "Candy", "Soda"],
    answer: 1,
  },
  {
    id: 4,
    question: "Wearing a mask helps to:",
    options: [
      "Protect yourself and others",
      "Make you invisible",
      "Increase hunger",
      "None",
    ],
    answer: 0,
  },
  {
    id: 5,
    question: "How often should you wash hands?",
    options: ["Before eating", "After toilet", "When dirty", "All of these"],
    answer: 3,
  },
];

const badges = [
  { id: 1, name: "Beginner", pointsRequired: 10, icon: "🥉" },
  { id: 2, name: "Intermediate", pointsRequired: 20, icon: "🥈" },
  { id: 3, name: "Expert", pointsRequired: 30, icon: "🥇" },
];

function getBadge(points) {
  let earned = badges[0];
  for (let b of badges) {
    if (points >= b.pointsRequired) earned = b;
  }
  return earned;
}

export default function App() {
  const [section, setSection] = useState("landing");
  const [points, setPoints] = useState(0);

  const [sortingItems, setSortingItems] = useState(shuffleArray(foodItems));
  const [healthyBin, setHealthyBin] = useState([]);
  const [unhealthyBin, setUnhealthyBin] = useState([]);
  const [sortingCompleted, setSortingCompleted] = useState(false);

  const [tapTarget, setTapTarget] = useState(null);
  const [tapScore, setTapScore] = useState(0);
  const [tapTimeLeft, setTapTimeLeft] = useState(30);
  const tapTimeoutRef = useRef(null);
  const tapIntervalRef = useRef(null);

  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const currentBadge = getBadge(points);

  function shuffleArray(array) {
    let arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function onDragStart(e, itemId) {
    e.dataTransfer.setData("text/plain", itemId);
  }

  function onDrop(e, binType) {
    e.preventDefault();
    const itemId = parseInt(e.dataTransfer.getData("text/plain"));
    const item = sortingItems.find((i) => i.id === itemId);
    if (!item) return;

    setSortingItems((old) => old.filter((i) => i.id !== itemId));

    if (binType === "healthy") setHealthyBin((old) => [...old, item]);
    else setUnhealthyBin((old) => [...old, item]);
  }

  function onDragOver(e) {
    e.preventDefault();
  }

  function finishSorting() {
    let correct = 0;
    for (let item of healthyBin) if (item.healthy) correct++;
    for (let item of unhealthyBin) if (!item.healthy) correct++;
    const earned = correct * 2;
    setPoints((p) => p + earned);
    setSortingCompleted(true);
  }

  function resetSorting() {
    setSortingItems(shuffleArray(foodItems));
    setHealthyBin([]);
    setUnhealthyBin([]);
    setSortingCompleted(false);
  }

  useEffect(() => {
    if (section === "tap") {
      setTapScore(0);
      setTapTimeLeft(30);

      function nextBehavior() {
        const randomIdx = Math.floor(Math.random() * riskyBehaviors.length);
        setTapTarget(riskyBehaviors[randomIdx]);
      }

      nextBehavior();
      tapIntervalRef.current = setInterval(nextBehavior, 1500);

      tapTimeoutRef.current = setInterval(() => {
        setTapTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(tapTimeoutRef.current);
            clearInterval(tapIntervalRef.current);
            setTapTarget(null);
            return 0;
          }
          return t - 1;
        });
      }, 1000);

      return () => {
        clearInterval(tapTimeoutRef.current);
        clearInterval(tapIntervalRef.current);
      };
    }
  }, [section]);

  function onTapClick(action) {
    if (!tapTarget) return;
    if (action === tapTarget.correct) {
      setTapScore((s) => s + 1);
      setPoints((p) => p + 1);
    }
  }

  function selectAnswer(index) {
    if (quizCompleted) return;
    setQuizAnswers((old) => {
      const newAnswers = old.slice();
      newAnswers[quizIndex] = index;
      return newAnswers;
    });
  }

  function nextQuestion() {
    if (quizIndex < quizQuestions.length - 1) setQuizIndex(quizIndex + 1);
  }

  function prevQuestion() {
    if (quizIndex > 0) setQuizIndex(quizIndex - 1);
  }

  function submitQuiz() {
    let correctCount = 0;
    quizAnswers.forEach((ans, i) => {
      if (ans === quizQuestions[i].answer) correctCount++;
    });
    setPoints((p) => p + correctCount * 2);
    setQuizCompleted(true);
  }

  function startLearning() {
    setSection("sorting");
    resetSorting();
    setTapScore(0);
    setQuizIndex(0);
    setQuizAnswers([]);
    setQuizCompleted(false);
    setPoints(0);
  }

  function goToTapGame() {
    setSection("tap");
  }

  function goToQuiz() {
    setSection("quiz");
  }

  function goToSummary() {
    setSection("summary");
  }

  const styles = {
    app: {
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      maxWidth: 480,
      margin: "auto",
      padding: 10,
      color: "#333",
    },
    header: {
      textAlign: "center",
      marginBottom: 10,
    },
    button: {
      backgroundColor: "#007bff",
      color: "white",
      border: "none",
      padding: "10px 20px",
      borderRadius: 5,
      fontSize: 18,
      cursor: "pointer",
      margin: "10px 5px",
      flex: "1 1 auto",
      minWidth: 120,
    },
    containerFlex: {
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: 10,
      marginTop: 10,
    },
    card: {
      backgroundColor: "#e3f2fd",
      padding: 10,
      borderRadius: 8,
      marginBottom: 10,
      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
    },
    dragItem: {
      userSelect: "none",
      padding: 8,
      margin: 5,
      borderRadius: 6,
      backgroundColor: "#fff",
      boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
      fontSize: 22,
      cursor: "grab",
      display: "inline-block",
      width: 60,
      textAlign: "center",
    },
    dropZone: {
      minHeight: 100,
      flex: 1,
      backgroundColor: "#bbdefb",
      borderRadius: 8,
      padding: 8,
      textAlign: "center",
      userSelect: "none",
    },
    disabledButton: {
      backgroundColor: "#aaa",
      cursor: "not-allowed",
    },
    quizOption: {
      padding: 10,
      margin: "5px 0",
      borderRadius: 6,
      border: "1px solid #007bff",
      cursor: "pointer",
      userSelect: "none",
    },
    quizOptionSelected: {
      backgroundColor: "#bbdefb",
    },
    quizOptionCorrect: {
      backgroundColor: "#c8e6c9",
      borderColor: "#388e3c",
      fontWeight: "bold",
    },
    quizOptionWrong: {
      backgroundColor: "#ffcdd2",
      borderColor: "#d32f2f",
      textDecoration: "line-through",
    },
    badge: {
      fontSize: 36,
      marginLeft: 8,
      verticalAlign: "middle",
    },
    footer: {
      marginTop: 20,
      fontSize: 14,
      textAlign: "center",
      color: "#555",
    },
    whatsappLink: {
      marginTop: 15,
      display: "block",
      textAlign: "center",
      color: "#25D366",
      fontWeight: "bold",
      textDecoration: "none",
    },
  };

  function Landing() {
    return (
      <div>
        <h1 style={styles.header}>Welcome to Health Learn!</h1>
        <p>
          Learn about diseases, hygiene, prevention, and vaccination through fun
          games and quizzes.
        </p>
        <p>
          Instructions: Play the sorting and tap games to understand healthy
          habits. Then test your knowledge with a quiz. Earn points and badges!
        </p>
        <button style={styles.button} onClick={startLearning} aria-label="Start Learning">
          Start Learning
        </button>
      </div>
    );
  }

  function SortingGame() {
    return (
      <div>
        <h2 style={styles.header}>Sorting Game: Healthy vs Unhealthy Food</h2>
        <p>Drag the food items into the correct bin.</p>

        <div style={{ marginBottom: 10 }}>
          <strong>Items to sort:</strong>
          <div>
            {sortingItems.map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => onDragStart(e, item.id)}
                style={styles.dragItem}
                aria-label={`Drag ${item.name}`}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    alert(
                      "Drag and drop supported on touchscreen or mouse only."
                    );
                  }
                }}
              >
                {item.icon} <br />
                <small>{item.name}</small>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
          <div
            onDrop={(e) => onDrop(e, "healthy")}
            onDragOver={onDragOver}
            style={styles.dropZone}
            aria-label="Healthy food bin"
          >
            <strong>Healthy Food</strong>
            <div>
              {healthyBin.map((item) => (
                <div key={item.id} style={styles.dragItem}>
                  {item.icon} <br />
                  <small>{item.name}</small>
                </div>
              ))}
            </div>
          </div>
          <div
            onDrop={(e) => onDrop(e, "unhealthy")}
            onDragOver={onDragOver}
            style={styles.dropZone}
            aria-label="Unhealthy food bin"
          >
            <strong>Unhealthy Food</strong>
            <div>
              {unhealthyBin.map((item) => (
                <div key={item.id} style={styles.dragItem}>
                  {item.icon} <br />
                  <small>{item.name}</small>
                </div>
              ))}
            </div>
          </div>
        </div>

        {!sortingCompleted && (
          <button
            style={styles.button}
            onClick={finishSorting}
            disabled={sortingItems.length > 0}
            aria-disabled={sortingItems.length > 0}
            aria-label="Finish sorting and check answers"
          >
            Finish Sorting
          </button>
        )}
        {sortingCompleted && (
          <>
            <p>
              You earned points for correct sorting! Total points: {points}
            </p>
            <button style={styles.button} onClick={goToTapGame} aria-label="Go to Tap Game">
              Next: Tap Game
            </button>
          </>
        )}
      </div>
    );
  }

  function TapGame() {
    return (
      <div>
        <h2 style={styles.header}>Tap Game: Prevent Disease Spread!</h2>
        <p>
          Tap the correct action quickly when you see risky behavior.
          <br />
          Time left: {tapTimeLeft}s | Score: {tapScore}
        </p>

        {tapTarget ? (
          <div style={{ marginBottom: 15, fontSize: 20, fontWeight: "bold" }}>
            Risky behavior: <em>{tapTarget.action}</em>
          </div>
        ) : (
          <div style={{ marginBottom: 15, fontSize: 20 }}>Game Over!</div>
        )}

        <div style={styles.containerFlex}>
          <button
            style={styles.button}
            onClick={() => onTapClick("wash")}
            disabled={!tapTarget}
            aria-disabled={!tapTarget}
            aria-label="Tap Wash Hands"
          >
            🧼 Wash Hands
          </button>
          <button
            style={styles.button}
            onClick={() => onTapClick("mask")}
            disabled={!tapTarget}
            aria-disabled={!tapTarget}
            aria-label="Tap Mask Up"
          >
            😷 Mask Up
          </button>
        </div>

        {tapTimeLeft === 0 && (
          <button style={styles.button} onClick={goToQuiz} aria-label="Go to Quiz Section">
            Next: Quiz
          </button>
        )}
      </div>
    );
  }

  function Quiz() {
    const current = quizQuestions[quizIndex];
    const selected = quizAnswers[quizIndex];

    return (
      <div>
        <h2 style={styles.header}>Quiz: Test Your Knowledge</h2>
        <p>
          Question {quizIndex + 1} of {quizQuestions.length}
        </p>
        <div style={{ marginBottom: 15 }}>
          <strong>{current.question}</strong>
        </div>
        <div>
          {current.options.map((opt, i) => {
            let style = { ...styles.quizOption };
            if (quizCompleted) {
              if (i === current.answer) style = { ...style, ...styles.quizOptionCorrect };
              else if (i === selected && i !== current.answer)
                style = { ...style, ...styles.quizOptionWrong };
            } else if (i === selected) {
              style = { ...style, ...styles.quizOptionSelected };
            }
            return (
              <div
                key={i}
                style={style}
                onClick={() => (!quizCompleted ? selectAnswer(i) : null)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !quizCompleted) selectAnswer(i);
                }}
                aria-pressed={selected === i}
                role="button"
                aria-label={`Answer option: ${opt}`}
              >
                {opt}
              </div>
            );
          })}
        </div>

        <div style={styles.containerFlex}>
          <button
            style={{ ...styles.button, flex: "0 0 auto" }}
            onClick={prevQuestion}
            disabled={quizIndex === 0}
            aria-disabled={quizIndex === 0}
            aria-label="Previous Question"
          >
            Previous
          </button>
          {quizIndex < quizQuestions.length - 1 && (
            <button
              style={{ ...styles.button, flex: "0 0 auto" }}
              onClick={nextQuestion}
              disabled={selected === undefined}
              aria-disabled={selected === undefined}
              aria-label="Next Question"
            >
              Next
            </button>
          )}
          {quizIndex === quizQuestions.length - 1 && !quizCompleted && (
            <button
              style={{ ...styles.button, flex: "0 0 auto" }}
              onClick={submitQuiz}
              disabled={selected === undefined}
              aria-disabled={selected === undefined}
              aria-label="Submit Quiz"
            >
              Submit Quiz
            </button>
          )}
          {quizCompleted && (
            <button
              style={styles.button}
              onClick={goToSummary}
              aria-label="Go to Summary"
            >
              See Summary
            </button>
          )}
        </div>
      </div>
    );
  }

  function Summary() {
    return (
      <div>
        <h2 style={styles.header}>Summary & Rewards</h2>
        <p>
          Total Points Earned: <strong>{points}</strong>
        </p>
        <p>
          Badge Earned:{" "}
          <span aria-label={currentBadge.name} role="img" style={styles.badge}>
            {currentBadge.icon}
          </span>{" "}
          {currentBadge.name}
        </p>
        <p>Great job learning about health and disease prevention!</p>

        <button
          style={styles.button}
          onClick={() => setSection("landing")}
          aria-label="Back to Landing Page"
        >
          Restart Learning
        </button>

        <a
          href="https://wa.me/1234567890?text=Hi%20Health%20Bot,%20I%20have%20some%20questions."
          target="_blank"
          rel="noopener noreferrer"
          style={styles.whatsappLink}
          aria-label="Chat with WhatsApp health bot"
        >
          💬 Click here to ask the bot more questions (WhatsApp)
        </a>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      {section === "landing" && <Landing />}
      {section === "sorting" && <SortingGame />}
      {section === "tap" && <TapGame />}
      {section === "quiz" && <Quiz />}
      {section === "summary" && <Summary />}

      <footer style={styles.footer}>
        © 2024 Health Learn - Educate, Prevent, Protect
      </footer>
    </div>
  );
}