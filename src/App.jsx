import { useState, useEffect } from "react";
import "./App.css";

const CAPACITY_OPTIONS = [250, 500, 750, 1000];
const GOAL_OPTIONS = [1000, 1500, 2000, 2500, 3000];

const ACHIEVEMENT_BADGES = [
  {
    id: "first-drop",
    name: "First Drop",
    description: "You logged your first water entry!",
    emoji: "💧",
    unlockText: "Log water for the first time",
  },
  {
    id: "first-bloom",
    name: "First Bloom",
    description: "You reached your daily water goal!",
    emoji: "🌱",
    unlockText: "Reach your daily goal once",
  },
  {
    id: "three-day-bloom",
    name: "Three-Day Bloom",
    description: "Three days of consistent hydration!",
    emoji: "🌷",
    unlockText: "Complete a 3-day streak",
  },
  {
    id: "hydration-hero",
    name: "Hydration Hero",
    description: "A whole week of healthy hydration!",
    emoji: "🦋",
    unlockText: "Complete a 7-day streak",
  },
  {
    id: "consistency-star",
    name: "Consistency Star",
    description: "Two weeks of staying hydrated!",
    emoji: "✨",
    unlockText: "Complete a 14-day streak",
  },
  {
    id: "aquabloom-master",
    name: "AquaBloom Master",
    description: "A month of amazing consistency!",
    emoji: "🏆",
    unlockText: "Complete a 30-day streak",
  },
  {
    id: "perfect-week",
    name: "Perfect Week",
    description: "You reached your daily goal for seven days in a row!",
    emoji: "🌈",
    unlockText: "Complete every daily goal for 7 days",
  },
];

const GARDEN_STYLES = [
  { value: "fairy", label: "Fairy Garden", description: "Dreamy pink skies, butterflies and sparkles" },
  { value: "cottage", label: "Cottage Garden", description: "A cozy garden with soft greens and flowers" },
  { value: "minimal", label: "Minimal Garden", description: "A calm, clean and simple botanical space" },
  { value: "enchanted", label: "Enchanted Garden", description: "A magical garden with twilight colours and glowing details" },
];

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDateFromKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getGardenWeather(date = new Date()) {
  const hour = date.getHours();

  // Night automatically takes priority from 7 PM to 6 AM.
  if (hour >= 19 || hour < 6) {
    return {
      type: "night",
      label: "Moonlit night",
      emoji: "🌙",
      message: "The garden is resting beneath the stars.",
    };
  }

  // This offline weather cycle changes every three hours.
  // The day number rotates the sequence so it is not identical daily.
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - startOfYear) / 86400000);
  const daytimeBlock = Math.floor((hour - 6) / 3);
  const weatherCycle = ["sunny", "cloudy", "rainy", "rainbow"];
  const offset = dayOfYear % weatherCycle.length;
  const type = weatherCycle[(daytimeBlock + offset) % weatherCycle.length];

  const descriptions = {
    sunny: {
      label: "Sunny day",
      emoji: "☀️",
      message: "Sunshine is warming your little garden.",
    },
    cloudy: {
      label: "Cloudy skies",
      emoji: "☁️",
      message: "Soft clouds are drifting over your garden.",
    },
    rainy: {
      label: "Gentle rain",
      emoji: "🌧️",
      message: "A little rain is refreshing the flowers.",
    },
    rainbow: {
      label: "Rainbow skies",
      emoji: "🌈",
      message: "A colourful rainbow has appeared in your garden.",
    },
  };

  return { type, ...descriptions[type] };
}

function App() {
  const today = dateKey(new Date());

  // SAVED SETTINGS
  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("aquabloom-settings") || "{}"
      );

      return {
        capacity: saved.capacity || 750,
        goal: saved.goal || 2250,
        gardenStyle: saved.gardenStyle || "fairy",
      };
    } catch {
      return { capacity: 750, goal: 2250, gardenStyle: "fairy" };
    }
  });

  // SAVED WATER RECORDS
  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("aquabloom-records") || "{}"
      );
    } catch {
      return {};
    }
  });

  // PERMANENT GARDEN DECORATION UNLOCKS
  const [gardenUnlocks, setGardenUnlocks] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("aquabloom-garden-unlocks") || "[]"
    );
  } catch {
    return [];
  }
  });

  // PERMANENT ACHIEVEMENT BADGE UNLOCKS
  const [badgeUnlocks, setBadgeUnlocks] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("aquabloom-badge-unlocks") || "[]"
      );
    } catch {
      return [];
    }
  });

  // PHASE 3 - GARDEN PREVIEW AND INTERACTION
  const [gardenPreview, setGardenPreview] = useState(false);
  const [selectedGardenDecoration, setSelectedGardenDecoration] = useState(null);

  // PHASE 4 - AUTOMATIC OFFLINE GARDEN WEATHER
  const [gardenWeather, setGardenWeather] = useState(() =>
    getGardenWeather(new Date())
  );

  useEffect(() => {
    const weatherTimer = window.setInterval(() => {
      setGardenWeather(getGardenWeather(new Date()));
    }, 60000);

    return () => window.clearInterval(weatherTimer);
  }, []);

  // NAVIGATION
  const [activeTab, setActiveTab] = useState("home");

  // SETTINGS INPUTS
  const [capacityCustomMode, setCapacityCustomMode] = useState(
    () => !CAPACITY_OPTIONS.includes(settings.capacity)
  );

  const [goalCustomMode, setGoalCustomMode] = useState(
    () => !GOAL_OPTIONS.includes(settings.goal)
  );

  const [customCapacity, setCustomCapacity] = useState("");
  const [customGoal, setCustomGoal] = useState("");

  // CALENDAR
  const [calendarMonth, setCalendarMonth] = useState(
    new Date().getMonth()
  );

  const [calendarYear, setCalendarYear] = useState(
    new Date().getFullYear()
  );

  const [selectedDate, setSelectedDate] = useState(today);

  // SAVE DATA
  useEffect(() => {
    localStorage.setItem(
      "aquabloom-settings",
      JSON.stringify(settings)
    );
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(
      "aquabloom-records",
      JSON.stringify(records)
    );
  }, [records]);


  useEffect(() => {
  localStorage.setItem(
    "aquabloom-garden-unlocks",
    JSON.stringify(gardenUnlocks)
  );
  }, [gardenUnlocks]);

  useEffect(() => {
  localStorage.setItem(
    "aquabloom-badge-unlocks",
    JSON.stringify(badgeUnlocks)
  );
  }, [badgeUnlocks]);
  // TODAY'S WATER
  const water = records[today]?.water || 0;
  const currentGoal = records[today]?.goal || settings.goal;

  const progress = Math.min(
    (water / currentGoal) * 100,
    100
  );

  const bottles = water / settings.capacity;
  const litres = (water / 1000).toFixed(2);

  const formatNumber = (value) =>
    value.toLocaleString("en-IN");

  // WATER ACTIONS
  const updateWater = (amount) => {
    setRecords((previous) => ({
      ...previous,
      [today]: {
        water: Math.max(
          0,
          (previous[today]?.water || 0) + amount
        ),
        goal: previous[today]?.goal || settings.goal,
      },
    }));
  };

  const addWater = () => updateWater(settings.capacity);
  const undoWater = () => updateWater(-settings.capacity);

  const resetWater = () => {
    if (
      window.confirm(
        "Are you sure you want to reset today's water record?"
      )
    ) {
      setRecords((previous) => ({
        ...previous,
        [today]: {
          water: 0,
          goal: previous[today]?.goal || settings.goal,
        },
      }));
    }
  };

  // SETTINGS ACTIONS
  const saveCapacity = (value) => {
    const number = Number(value);

    if (Number.isFinite(number) && number > 0) {
      setSettings((previous) => ({
        ...previous,
        capacity: number,
      }));
    }
  };

  const saveGoal = (value) => {
    const number = Number(value);

    if (Number.isFinite(number) && number > 0) {
      setSettings((previous) => ({
        ...previous,
        goal: number,
      }));
    }
  };

  // WEEKLY DATA
  const getWeekData = () => {
    const date = new Date();
    const day = date.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;

    date.setDate(date.getDate() + mondayOffset);

    return Array.from({ length: 7 }, (_, index) => {
      const current = new Date(date);
      current.setDate(date.getDate() + index);

      const key = dateKey(current);

      return {
        key,
        day: current.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        amount: records[key]?.water || 0,
      };
    });
  };

  const weekData = getWeekData();

  const weeklyTotal = weekData.reduce(
    (total, day) => total + day.amount,
    0
  );

  const maxWater = Math.max(
    ...weekData.map((day) => day.amount),
    1
  );

  // GOAL COMPLETION
  const isGoalReached = (key) => {
    const record = records[key];

    if (!record) return false;

    return record.water >= (record.goal || settings.goal);
  };

  // CHECK WHETHER ANY COMPLETE MONDAY-SUNDAY WEEK
  // HAS REACHED THE DAILY GOAL EVERY DAY
  const hasPerfectWeek = () => {
    const recordedDates = Object.keys(records);

    for (const key of recordedDates) {
      const date = getDateFromKey(key);
      const weekday = date.getDay();

      const mondayOffset = weekday === 0 ? -6 : 1 - weekday;

      const monday = new Date(date);
      monday.setDate(date.getDate() + mondayOffset);

      const allSevenDaysComplete = Array.from(
        { length: 7 },
        (_, index) => {
          const current = new Date(monday);
          current.setDate(monday.getDate() + index);

          const currentKey = dateKey(current);

          return currentKey <= today && isGoalReached(currentKey);
        }
      ).every(Boolean);

      if (allSevenDaysComplete) {
        return true;
      }
    }

    return false;
  };

  // CURRENT STREAK
  let currentStreak = 0;
  const streakDate = new Date();

  if (!isGoalReached(today)) {
    streakDate.setDate(streakDate.getDate() - 1);
  }

  while (isGoalReached(dateKey(streakDate))) {
    currentStreak++;
    streakDate.setDate(streakDate.getDate() - 1);
  }

    // BEST STREAK
  const sortedDates = Object.keys(records).sort();

  let bestStreak = 0;
  let runningStreak = 0;
  let previousDate = null;

  sortedDates.forEach((key) => {
    if (isGoalReached(key)) {
      const date = getDateFromKey(key);

      const difference = previousDate
        ? Math.round(
            (date.getTime() - previousDate.getTime()) /
              86400000
          )
        : 0;

      runningStreak =
        difference === 1 ? runningStreak + 1 : 1;

      bestStreak = Math.max(bestStreak, runningStreak);
      previousDate = date;
    } else {
      runningStreak = 0;
      previousDate = null;
    }
  });

    // CHECK WHICH ACHIEVEMENT BADGES HAVE BEEN EARNED
  const earnedBadgeIds = [];

  const hasAnyWaterEntry = Object.values(records).some(
    (record) => record.water > 0
  );

  const hasReachedGoal = Object.values(records).some(
    (record) =>
      record.water > 0 &&
      record.water >= (record.goal || settings.goal)
  );

  if (hasAnyWaterEntry) {
    earnedBadgeIds.push("first-drop");
  }

  if (hasReachedGoal) {
    earnedBadgeIds.push("first-bloom");
  }

  if (bestStreak >= 3) {
    earnedBadgeIds.push("three-day-bloom");
  }

  if (bestStreak >= 7) {
    earnedBadgeIds.push("hydration-hero");
  }

  if (bestStreak >= 14) {
    earnedBadgeIds.push("consistency-star");
  }

  if (bestStreak >= 30) {
    earnedBadgeIds.push("aquabloom-master");
  }

  if (hasPerfectWeek()) {
    earnedBadgeIds.push("perfect-week");
  }

  const unlockedBadgeIds = [
  ...new Set([...badgeUnlocks, ...earnedBadgeIds]),
  ];

  const unlockedBadgeCount = ACHIEVEMENT_BADGES.filter((badge) =>
    unlockedBadgeIds.includes(badge.id)
  ).length;

  const nextBadge = ACHIEVEMENT_BADGES.find(
    (badge) => !unlockedBadgeIds.includes(badge.id)
  );

  const badgeProgress =
    (unlockedBadgeCount / ACHIEVEMENT_BADGES.length) * 100;

  // SAVE BADGES PERMANENTLY
  useEffect(() => {
    setBadgeUnlocks((previous) => {
      const combined = [
        ...new Set([...previous, ...earnedBadgeIds]),
      ];

      if (
        combined.length === previous.length &&
        combined.every((id) => previous.includes(id))
      ) {
        return previous;
      }

      return combined;
    });
  }, [records, bestStreak, settings.goal]);

  // GARDEN DECORATION REWARDS
  const GARDEN_REWARDS = [
  {
    id: "flowers",
    days: 3,
    name: "Flower Collection",
    description: "A beautiful collection of extra garden flowers.",
    emoji: "🌷",
  },
  {
    id: "butterflies",
    days: 7,
    name: "Butterfly Friends",
    description: "Little butterflies visit your garden.",
    emoji: "🦋",
  },
  {
    id: "mushrooms",
    days: 14,
    name: "Magic Mushrooms",
    description: "Add magical mushrooms to your garden.",
    emoji: "🍄",
  },
  {
    id: "lights",
    days: 21,
    name: "Fairy Lights",
    description: "Beautiful glowing lights decorate your garden.",
    emoji: "✨",
  },
  {
    id: "pond",
    days: 30,
    name: "Mini Garden Pond",
    description: "A peaceful little pond completes your garden.",
    emoji: "🪷",
  },
  ];

  // UNLOCK REWARDS PERMANENTLY
  useEffect(() => {
    const newlyUnlocked = GARDEN_REWARDS
      .filter((reward) => bestStreak >= reward.days)
      .map((reward) => reward.id);

    setGardenUnlocks((previous) => {
      const combined = [...new Set([...previous, ...newlyUnlocked])];

      if (
        combined.length === previous.length &&
        combined.every((id) => previous.includes(id))
      ) {
        return previous;
      }

      return combined;
    });
  }, [bestStreak]);

  const hasDecoration = (id) => gardenUnlocks.includes(id);
  const canShowDecoration = (id) =>
  hasDecoration(id) || gardenPreview;
    // GARDEN PROGRESS
  const gardenProgress = Math.min(
    Math.round((water / currentGoal) * 100),
    100
  );

  let plantEmoji = "🌱";
  let plantStage = "Little Sprout";
  let plantMessage =
    "Your little plant is waiting for its first drops!";

  if (gardenProgress >= 100) {
    plantEmoji = "🌸";
    plantStage = "Blooming Plant";
    plantMessage =
      "You did it! Your plant is blooming beautifully!";
  } else if (gardenProgress >= 50) {
    plantEmoji = "🪴";
    plantStage = "Healthy Plant";
    plantMessage =
      "Wonderful! Your plant is growing strong.";
  } else if (gardenProgress >= 25) {
    plantEmoji = "🌿";
    plantStage = "Growing Plant";
    plantMessage =
      "Your plant has grown new leaves. Keep going!";
  }

  let gardenReward =
    "Keep watering your plant to unlock decorations!";

  if (currentStreak >= 14) {
    gardenReward =
      "Two-week streak! Your garden is a little paradise! 🦋";
  } else if (currentStreak >= 7) {
    gardenReward =
      "One-week streak! You've unlocked butterflies! 🦋";
  } else if (currentStreak >= 3) {
    gardenReward =
      "Three-day streak! You've unlocked garden flowers! 🌼";
  }

  const gardenDecoration =
    currentStreak >= 7
      ? "🦋 🌼 🦋"
      : currentStreak >= 3
      ? "🌼 🌷 🌼"
      : "🌱 🌿 🌱";

  // CALENDAR
  const firstDay = new Date(
    calendarYear,
    calendarMonth,
    1
  );

  const daysInMonth = new Date(
    calendarYear,
    calendarMonth + 1,
    0
  ).getDate();

  const startingDay = (firstDay.getDay() + 6) % 7;

  const changeMonth = (amount) => {
    const next = new Date(
      calendarYear,
      calendarMonth + amount,
      1
    );

    setCalendarMonth(next.getMonth());
    setCalendarYear(next.getFullYear());
  };

  const selectedWater = records[selectedDate]?.water || 0;
  const selectedGoal =
    records[selectedDate]?.goal || settings.goal;

  const selectedDateObject = getDateFromKey(selectedDate);

  // PAGE HEADER
  const pageTitles = {
    home: "Home",
    insights: "Your Insights",
    garden: "My Garden",
    achievements: "Achievements",
    settings: "Settings",
  };

  return (
    <div className="app-container">

      {/* HEADER */}
      <header className="top-bar">
        <div className="brand">
          <span className="brand-icon">💧</span>
          <span>AquaBloom</span>
        </div>

        <div className="header-right">
          <div className="date">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "short",
            })}
          </div>
        </div>
      </header>

      <main className="dashboard page-content">

        <div className="page-title">
          <p className="small-heading">YOUR PERSONAL SPACE</p>
          <h1>{pageTitles[activeTab]}</h1>
        </div>

        {/* =================================
            HOME DASHBOARD
        ================================= */}
        {activeTab === "home" && (
          <>
            <section className="welcome">
              <p className="small-heading">
                YOUR DAILY HYDRATION SPACE
              </p>

              <h1>Hello, sunshine! ☀️</h1>

              <p>
                Every little sip is a step towards a healthier you.
              </p>
            </section>

            <section className="main-card">
              <div className="card-heading">
                <div>
                  <p className="small-heading">
                    TODAY'S PROGRESS
                  </p>
                  <h2>Your hydration</h2>
                </div>

                <span className="drop-icon">💧</span>
              </div>

              <div className="water-display">
                <div
                  className="water-circle"
                  style={{ "--water-level": `${progress}%` }}
                >
                  <div className="water-liquid" />

                  <div className="water-circle-content">
                    <span className="big-drop">💧</span>
                    <h2>{formatNumber(water)}</h2>
                    <p>ml consumed</p>
                    <strong>{Math.round(progress)}%</strong>
                  </div>
                </div>
              </div>

              <div className="progress-details">
                <div className="progress-label">
                  <span>Daily target</span>
                  <strong>{formatNumber(currentGoal)} ml</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="progress-message">
                  {water >= currentGoal
                    ? "Amazing! You reached your target! 🌸"
                    : `${formatNumber(currentGoal - water)} ml left to reach your target`}
                </p>
              </div>

              <div className="divider" />

              <div className="bottle-info">
                <div>
                  <span className="info-icon">🧴</span>

                  <div>
                    <strong>
                      {Number(bottles.toFixed(2))} bottles
                    </strong>
                    <p>{settings.capacity} ml per bottle</p>
                  </div>
                </div>

                <div className="bottle-count">
                  {Number(bottles.toFixed(2))}
                </div>
              </div>

              <button className="refill-button" onClick={addWater}>
                <span>＋</span> I filled my bottle!
              </button>

              <div className="secondary-actions">
                <button onClick={undoWater} disabled={water === 0}>
                  ↶ Undo refill
                </button>

                <button onClick={resetWater} disabled={water === 0}>
                  Reset today
                </button>
              </div>
            </section>

            <section className="quick-stats">
              <div className="stat-card">
                <span>💧</span>
                <p>Total consumed</p>
                <h3>{litres} L</h3>
              </div>

              <div className="stat-card">
                <span>🧴</span>
                <p>Bottles filled</p>
                <h3>{Number(bottles.toFixed(2))}</h3>
              </div>
            </section>

            <section className="home-tip">
              <span>🌷</span>
              <div>
                <strong>A little reminder</strong>
                <p>
                  Take a small water break and keep your day blooming!
                </p>
              </div>
            </section>
          </>
        )}

        

        {/* =================================
            INSIGHTS DASHBOARD
        ================================= */}
        {activeTab === "insights" && (
          <>
            <section className="history-card">
              <div className="section-heading">
                <div>
                  <p className="small-heading">
                    YOUR WEEK AT A GLANCE
                  </p>
                  <h2>Weekly progress 📊</h2>
                </div>

                <span className="history-icon">💧</span>
              </div>

              <div className="weekly-summary">
                <strong>{(weeklyTotal / 1000).toFixed(2)} L</strong>
                <span>Total this week</span>
              </div>

              <div className="weekly-chart">
                {weekData.map((day) => (
                  <div className="chart-column" key={day.key}>
                    <span className="chart-value">
                      {day.amount > 0
                        ? (day.amount / 1000).toFixed(1)
                        : ""}
                    </span>

                    <div className="chart-track">
                      <div
                        className="chart-bar"
                        style={{
                          height: `${(day.amount / maxWater) * 100}%`,
                        }}
                      />
                    </div>

                    <span className="chart-day">{day.day}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="streak-card">
              <div className="streak-item">
                <span>🔥</span>
                <div>
                  <h2>{currentStreak} days</h2>
                  <p>Current streak</p>
                </div>
              </div>

              <div className="streak-divider" />

              <div className="streak-item">
                <span>🏆</span>
                <div>
                  <h2>{bestStreak} days</h2>
                  <p>Best streak</p>
                </div>
              </div>
            </section>

            <section className="history-card calendar-card glass-calendar">
            <div className="calendar-top">
              <div>
                <p className="small-heading">YOUR HYDRATION HISTORY</p>
                <h2>Water Calendar <span>🗓️</span></h2>
                <p className="calendar-subtitle">
                  Every little drop makes a difference.
                </p>
              </div>
            </div>

            {/* MONTH NAVIGATION */}
            <div className="calendar-navigation glass-navigation">
              <button
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                ‹
              </button>

              <strong>
                {new Date(calendarYear, calendarMonth).toLocaleDateString(
                  "en-IN",
                  {
                    month: "long",
                    year: "numeric",
                  }
                )}
              </strong>

              <button
                onClick={() => changeMonth(1)}
                disabled={
                  calendarYear === new Date().getFullYear() &&
                  calendarMonth === new Date().getMonth()
                }
                aria-label="Next month"
              >
                ›
              </button>
            </div>

            {/* CALENDAR GRID */}
            <div className="calendar-grid glass-calendar-grid">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (day, index) => (
                  <div className="calendar-weekday" key={index}>
                    {day}
                  </div>
                )
              )}

              {Array.from({ length: startingDay }).map((_, index) => (
                <div key={`empty-${index}`} className="calendar-empty" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, index) => {
                const day = index + 1;

                const key = dateKey(
                  new Date(calendarYear, calendarMonth, day)
                );

                const record = records[key];

                const completed =
                  record &&
                  record.water >= (record.goal || settings.goal);

                const hasWater = record && record.water > 0;
                const isSelected = selectedDate === key;
                const isToday = today === key;
                const isFuture = key > today;

                return (
                  <button
                    key={key}
                    className={`calendar-day glass-calendar-day ${
                      completed ? "completed" : ""
                    } ${isSelected ? "selected" : ""} ${
                      isToday ? "today" : ""
                    }`}
                    disabled={isFuture}
                    onClick={() => setSelectedDate(key)}
                    aria-label={`${day}, ${
                      completed
                        ? "daily goal completed"
                        : hasWater
                        ? "water recorded"
                        : "no water recorded"
                    }`}
                  >
                    <span>{day}</span>

                    <span className="calendar-indicators">
                      {hasWater && <i className="calendar-dot" />}
                      {completed && <i className="calendar-goal-dot" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* LEGEND */}
            <div className="calendar-legend glass-calendar-legend">
              <span>
                <i className="calendar-dot" />
                Water recorded
              </span>

              <span>
                <i className="calendar-goal-dot" />
                Goal completed
              </span>
            </div>

            {/* SELECTED DAY */}
            <div className="selected-day glass-selected-day">
              <div className="selected-day-heading">
                <span>💧</span>
                <div>
                  <small>YOUR SELECTED DAY</small>
                  <strong>
                    {selectedDateObject.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </strong>
                </div>
              </div>

              <div className="selected-day-info">
                <div>
                  <span>Water consumed</span>
                  <strong>{(selectedWater / 1000).toFixed(2)} L</strong>
                </div>

                <div>
                  <span>Daily target</span>
                  <strong>{formatNumber(selectedGoal)} ml</strong>
                </div>
              </div>

              <p className="calendar-result">
                {selectedWater >= selectedGoal && selectedWater > 0
                  ? "Wonderful! Daily goal completed! 🌸"
                  : `${formatNumber(
                      Math.max(selectedGoal - selectedWater, 0)
                    )} ml remaining to reach the goal`}
              </p>
            </div>
          </section>
          </>
        )}


        {/* =================================
            GARDEN DASHBOARD
        ================================= */}
        {activeTab === "garden" && (
          <>
            <section className="garden-welcome">
              <p className="small-heading">
                YOUR PERSONAL GARDEN ·{" "}
                {GARDEN_STYLES.find(
                  (style) =>
                    style.value === (settings.gardenStyle || "fairy")
                )?.label.toUpperCase()}
              </p>

              <h2>A little garden of happiness 🌷</h2>

              <p>
                Every time you take care of yourself, your garden
                grows a little more.
              </p>
            </section>

            <section
              className={`garden-card garden-theme-${settings.gardenStyle}`}
            >
              <div className="garden-heading">
                <p className="small-heading">TODAY'S PLANT</p>
                <h2>{plantStage}</h2>
                <p>{plantMessage}</p>
              </div>

              {/* GARDEN SCENE */}
              <div
                className={`garden-scene ${settings.gardenStyle}-garden-scene weather-${gardenWeather.type} ${
                  gardenProgress >= 100
                    ? "garden-growth-bloom"
                    : gardenProgress >= 50
                    ? "garden-growth-healthy"
                    : gardenProgress >= 25
                    ? "garden-growth-growing"
                    : "garden-growth-sprout"
                }`}
              >
                <div className="fairy-sky-glow" />

                {/* AUTOMATIC WEATHER DISPLAY */}
                <div className={`garden-weather-badge weather-badge-${gardenWeather.type}`}>
                  <span>{gardenWeather.emoji}</span>
                  <span>{gardenWeather.label}</span>
                </div>

                {gardenWeather.type === "sunny" && (
                  <>
                    <div className="fairy-sun">☀️</div>
                    <div className="weather-sun-rays" />
                  </>
                )}

                {(gardenWeather.type === "cloudy" ||
                  gardenWeather.type === "rainy") && (
                  <>
                    <div className="fairy-cloud fairy-cloud-one">☁️</div>
                    <div className="fairy-cloud fairy-cloud-two">☁️</div>
                    {gardenWeather.type === "rainy" && (
                      <div className="garden-rain" aria-hidden="true">
                        {Array.from({ length: 18 }, (_, index) => (
                          <span key={index} style={{ "--drop": index }} />
                        ))}
                      </div>
                    )}
                  </>
                )}

                {gardenWeather.type === "rainbow" && (
                  <>
                    <div className="fairy-cloud fairy-cloud-one">☁️</div>
                    <div className="garden-rainbow" aria-hidden="true" />
                    <div className="rainbow-sparkles">✦　✧　✦</div>
                  </>
                )}

                {gardenWeather.type === "night" && (
                  <>
                    <div className="garden-night-moon">🌙</div>
                    <div className="garden-night-stars" aria-hidden="true">
                      <span>✦</span><span>✧</span><span>✦</span>
                      <span>✧</span><span>·</span><span>✦</span>
                    </div>
                    <div className="garden-fireflies" aria-hidden="true">
                      {Array.from({ length: 8 }, (_, index) => (
                        <span key={index} style={{ "--fly": index }} />
                      ))}
                    </div>
                  </>
                )}

                {(hasDecoration("butterflies") || gardenPreview) && (
                  <div className="garden-living-butterflies" aria-hidden="true">
                    <span>🦋</span>
                    <span>🦋</span>
                  </div>
                )}

                <span className="fairy-sparkle sparkle-one">✦</span>
                <span className="fairy-sparkle sparkle-two">✧</span>
                <span className="fairy-sparkle sparkle-three">✦</span>
                <span className="fairy-sparkle sparkle-four">✧</span>

                                {/* INTERACTIVE GARDEN DECORATIONS */}
                {GARDEN_REWARDS.map((reward) =>
                  canShowDecoration(reward.id) ? (
                    <button
                      type="button"
                      key={reward.id}
                      className={`interactive-garden-decoration garden-item-${reward.id}`}
                      onClick={() =>
                        setSelectedGardenDecoration(reward)
                      }
                      title={reward.name}
                      aria-label={reward.name}
                    >
                      {reward.emoji}
                    </button>
                  ) : null
                )}

                {/* MAIN PLANT */}
                <div className="garden-plant fairy-main-plant">
                  <span className="garden-plant-emoji">
                    {plantEmoji}
                  </span>
                </div>

                <div className="garden-ground fairy-ground" />

                <div className="fairy-grass grass-left">🌿</div>
                <div className="fairy-grass grass-right">🌿</div>
              </div>

              <div className="garden-weather-message">
                <span>{gardenWeather.emoji}</span>
                <p>{gardenWeather.message}</p>
                <small>Weather changes automatically throughout the day</small>
              </div>

              {/* SELECTED DECORATION DETAILS */}
              {selectedGardenDecoration && (
                <div className="garden-decoration-info">
                  <span>{selectedGardenDecoration.emoji}</span>

                  <div>
                    <strong>
                      {selectedGardenDecoration.name}
                    </strong>

                    <p>
                      {selectedGardenDecoration.description}
                    </p>

                    <small>
                      {hasDecoration(selectedGardenDecoration.id)
                        ? "Permanently unlocked in your garden"
                        : "Preview item — complete the streak to unlock it"}
                    </small>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedGardenDecoration(null)}
                    aria-label="Close decoration details"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* GARDEN PROGRESS */}
              <div className="garden-details">
                <div className="garden-stage-row">
                  <div>
                    <span className="garden-label">
                      TODAY'S GARDEN PROGRESS
                    </span>

                    <h3>{plantStage}</h3>
                  </div>

                  <span className="garden-percentage">
                    {gardenProgress}%
                  </span>
                </div>

                <div className="garden-progress-track">
                  <div
                    className="garden-progress-fill"
                    style={{ width: `${gardenProgress}%` }}
                  />
                </div>

                <p className="garden-message">
                  {water >= currentGoal
                    ? "Your daily goal is complete. Your plant is blooming!"
                    : `${formatNumber(
                        Math.max(currentGoal - water, 0)
                      )} ml more to help your plant bloom.`}
                </p>
              </div>
            </section>

            {/* GROWTH JOURNEY */}
            <section className="garden-card garden-stage-card">
              <div className="section-heading">
                <div>
                  <p className="small-heading">GROWTH JOURNEY</p>
                  <h2>Plant milestones 🌱</h2>
                </div>
              </div>

              <div className="garden-milestones">
                <div className={gardenProgress >= 25 ? "unlocked" : ""}>
                  <span>🌿</span>
                  <strong>25%</strong>
                  <small>New leaves</small>
                </div>

                <div className={gardenProgress >= 50 ? "unlocked" : ""}>
                  <span>🪴</span>
                  <strong>50%</strong>
                  <small>Healthy plant</small>
                </div>

                <div className={gardenProgress >= 100 ? "unlocked" : ""}>
                  <span>🌸</span>
                  <strong>100%</strong>
                  <small>Blooming</small>
                </div>
              </div>
            </section>

            {/* SPECIAL REWARDS */}
            <section className="garden-card garden-rewards-card">
              <div className="section-heading">
                <div>
                  <p className="small-heading">SPECIAL REWARDS</p>
                  <h2>Your garden rewards 🏅</h2>
                </div>
              </div>

              <div className="garden-reward">
                <span>🔥</span>
                <div>
                  <strong>{currentStreak}-day current streak</strong>
                  <p>{gardenReward}</p>
                </div>
              </div>

              <div className="garden-reward">
                <span>🏆</span>
                <div>
                  <strong>{bestStreak}-day best streak</strong>
                  <p>
                    Keep completing your daily goals to grow your
                    garden collection.
                  </p>
                </div>
              </div>
            </section>

            {/* GARDEN COLLECTION */}
            <section className="garden-card garden-collection-card">
              <div className="section-heading">
                <div>
                  <p className="small-heading">YOUR SPECIAL ITEMS</p>
                  <h2>Garden Collection 🌸</h2>
                </div>

                <span className="collection-count">
                  {gardenUnlocks.length}/{GARDEN_REWARDS.length}
                </span>
              </div>

              <p className="collection-intro">
                Complete hydration streaks to collect beautiful decorations.
                Every decoration you unlock stays yours!
              </p>

              {/* GARDEN PREVIEW TOGGLE */}
              <div className="garden-preview-control">
                <div>
                  <strong>✨ Garden Preview</strong>
                  <p>
                    Temporarily display all decorations, including locked ones.
                  </p>
                </div>

                <button
                  type="button"
                  className={`preview-toggle ${
                    gardenPreview ? "preview-active" : ""
                  }`}
                  onClick={() => {
                    setGardenPreview((previous) => !previous);
                    setSelectedGardenDecoration(null);
                  }}
                  aria-pressed={gardenPreview}
                >
                  {gardenPreview ? "Preview ON" : "Preview OFF"}
                </button>
              </div>

              {/* COLLECTION ITEMS */}
              <div className="collection-grid">
                {GARDEN_REWARDS.map((reward) => {
                  const unlocked = hasDecoration(reward.id);

                  return (
                    <div
                      key={reward.id}
                      className={`collection-item ${
                        unlocked
                          ? "collection-unlocked"
                          : "collection-locked"
                      }`}
                    >
                      <div className="collection-emoji">
                        {unlocked ? reward.emoji : "🔒"}
                      </div>

                      <strong>{reward.name}</strong>

                      <p>{reward.description}</p>

                      <span className="collection-status">
                        {unlocked
                          ? "✓ Unlocked"
                          : `Unlock at ${reward.days} days`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            
          </>
        )}

        {/* =================================
            ACHIEVEMENTS DASHBOARD
        ================================= */}
        {activeTab === "achievements" && (
          <>
            <section className="achievement-overview">
              <p className="small-heading">YOUR LITTLE MILESTONES</p>
              <h2>Every drop counts! 🏅</h2>
              <p>
                Celebrate your hydration journey and collect special
                AquaBloom achievements.
              </p>

              <div className="achievement-progress-info">
                <div>
                  <strong>{unlockedBadgeCount} of {ACHIEVEMENT_BADGES.length}</strong>
                  <span> badges collected</span>
                </div>

                <strong>{Math.round(badgeProgress)}%</strong>
              </div>

              <div className="achievement-progress-track">
                <div
                  className="achievement-progress-fill"
                  style={{ width: `${badgeProgress}%` }}
                />
              </div>

              <div className="achievement-completion-message">
                {unlockedBadgeCount === ACHIEVEMENT_BADGES.length
                  ? "Amazing! You collected every AquaBloom badge! 🌈"
                  : "Keep going! More beautiful achievements are waiting for you. 🌸"}
              </div>
            </section>

            {nextBadge && (
              <section className="next-achievement-card">
                <p className="small-heading">YOUR NEXT MILESTONE</p>

                <div className="next-achievement-content">
                  <span className="next-achievement-emoji">
                    {nextBadge.emoji}
                  </span>

                  <div>
                    <h3>{nextBadge.name}</h3>
                    <p>{nextBadge.description}</p>
                    <span>{nextBadge.unlockText}</span>
                  </div>
                </div>
              </section>
            )}

            <section className="garden-card badge-collection-section">
              <div className="section-heading badge-collection-heading">
                <div>
                  <p className="small-heading">YOUR COLLECTION</p>
                  <h2>Achievement Badges 🏅</h2>
                </div>

                <span className="collection-count">
                  {unlockedBadgeCount}/{ACHIEVEMENT_BADGES.length}
                </span>
              </div>

              <p className="collection-intro">
                Complete hydration challenges to earn special badges.
                Every badge you unlock stays yours!
              </p>

              <div className="badge-collection-grid">
                {ACHIEVEMENT_BADGES.map((badge) => {
                  const unlocked = unlockedBadgeIds.includes(badge.id);

                  return (
                    <div
                      key={badge.id}
                      className={`achievement-badge-card ${
                        unlocked
                          ? "achievement-badge-unlocked"
                          : "achievement-badge-locked"
                      }`}
                    >
                      <div className="achievement-badge-icon">
                        {unlocked ? badge.emoji : "🔒"}
                      </div>

                      <strong>{badge.name}</strong>

                      <p>{badge.description}</p>

                      <span className="achievement-badge-status">
                        {unlocked
                          ? "✓ Badge earned"
                          : badge.unlockText}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}




        
        {/* =================================
            SETTINGS DASHBOARD
        ================================= */}
        {activeTab === "settings" && (
          <>
            <section className="settings-page-card">
              <div className="section-heading">
                <div>
                  <p className="small-heading">PERSONALIZE AQUABLOOM</p>
                  <h2>My hydration settings ⚙️</h2>
                </div>
              </div>

              {/* BOTTLE CAPACITY */}
              <div className="modal-setting">
                <label htmlFor="capacity-choice">My bottle capacity</label>

                <select
                  id="capacity-choice"
                  value={capacityCustomMode ? "custom" : String(settings.capacity)}
                  onChange={(event) => {
                    if (event.target.value === "custom") {
                      setCapacityCustomMode(true);
                      setCustomCapacity(String(settings.capacity));
                    } else {
                      setCapacityCustomMode(false);
                      setCustomCapacity("");
                      saveCapacity(event.target.value);
                    }
                  }}
                >
                  {CAPACITY_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {formatNumber(value)} ml
                    </option>
                  ))}
                  <option value="custom">Custom capacity</option>
                </select>

                {capacityCustomMode && (
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter bottle capacity in ml"
                    value={customCapacity}
                    onChange={(event) => {
                      setCustomCapacity(event.target.value);
                      saveCapacity(event.target.value);
                    }}
                  />
                )}

                <p className="setting-hint">
                  Current bottle: {formatNumber(settings.capacity)} ml
                </p>
              </div>

              {/* DAILY WATER TARGET */}
              <div className="modal-setting">
                <label htmlFor="goal-choice">My daily water target</label>

                <select
                  id="goal-choice"
                  value={goalCustomMode ? "custom" : String(settings.goal)}
                  onChange={(event) => {
                    if (event.target.value === "custom") {
                      setGoalCustomMode(true);
                      setCustomGoal(String(settings.goal));
                    } else {
                      setGoalCustomMode(false);
                      setCustomGoal("");
                      saveGoal(event.target.value);
                    }
                  }}
                >
                  {GOAL_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {formatNumber(value)} ml
                    </option>
                  ))}
                  <option value="custom">Custom target</option>
                </select>

                {goalCustomMode && (
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter daily target in ml"
                    value={customGoal}
                    onChange={(event) => {
                      setCustomGoal(event.target.value);
                      saveGoal(event.target.value);
                    }}
                  />
                )}

                <p className="setting-hint">
                  Current target: {formatNumber(settings.goal)} ml
                </p>
              </div>

              {/* GARDEN STYLE */}
              <div className="modal-setting garden-style-setting">
                <label htmlFor="garden-style-choice">
                  Choose my garden style
                </label>

                <select
                  id="garden-style-choice"
                  value={settings.gardenStyle || "fairy"}
                  onChange={(event) =>
                    setSettings((previous) => ({
                      ...previous,
                      gardenStyle: event.target.value,
                    }))
                  }
                >
                  {GARDEN_STYLES.map((style) => (
                    <option key={style.value} value={style.value}>
                      {style.label}
                    </option>
                  ))}
                </select>

                <p className="setting-hint">
                  {GARDEN_STYLES.find(
                    (style) =>
                      style.value === (settings.gardenStyle || "fairy")
                  )?.description}
                </p>
              </div>

              {/* CURRENT SETTINGS PREVIEW */}
              <div className="settings-preview">
                <span>💧</span>
                <div>
                  <strong>Your current setup</strong>
                  <p>
                    {settings.capacity} ml bottle ·{" "}
                    {formatNumber(settings.goal)} ml daily target
                    <br />
                    {GARDEN_STYLES.find(
                      (style) =>
                        style.value === (settings.gardenStyle || "fairy")
                    )?.label}
                  </p>
                </div>
              </div>
            </section>

            <section className="settings-note">
              <span>🌸</span>
              <div>
                <strong>Your AquaBloom space</strong>
                <p>
                  Your water records, weekly history and garden progress are
                  saved automatically on this device.
                </p>
              </div>
            </section>
          </>
        )}


        <footer>
          Made with 💙 for your well-being
        </footer>
      </main>

        {/* BOTTOM NAVIGATION */}
        <nav className="bottom-navigation">
          <button
            className={activeTab === "home" ? "active" : ""}
            onClick={() => setActiveTab("home")}
          >
            <span>🏠</span>
            <small>Home</small>
          </button>

          <button
            className={activeTab === "insights" ? "active" : ""}
            onClick={() => setActiveTab("insights")}
          >
            <span>📊</span>
            <small>Insights</small>
          </button>

          <button
            className={activeTab === "garden" ? "active" : ""}
            onClick={() => setActiveTab("garden")}
          >
            <span>🌸</span>
            <small>Garden</small>
          </button>

          <button
            className={activeTab === "achievements" ? "active" : ""}
            onClick={() => setActiveTab("achievements")}
          >
            <span>🏅</span>
            <small>Badges</small>
          </button>

          <button
            className={activeTab === "settings" ? "active" : ""}
            onClick={() => setActiveTab("settings")}
          >
            <span>⚙️</span>
            <small>Settings</small>
          </button>
        </nav>
      </div>
    );
  }

  export default App;

              