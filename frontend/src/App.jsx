import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  ClipboardCheck,
  BarChart3,
  Bot,
  Settings,
  Bell,
  Search,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Brain,
  Activity,
  Sparkles,
  ArrowLeft,
  Send,
  RefreshCw,
  Check,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import "./App.css";

const API = "http://127.0.0.1:8000";


/* =========================================================
   DEMO STUDENTS
========================================================= */

const demoStudents = [
  {
    id: "ST1024",
    name: "Arun Kumar",
    department: "Computer Science",
    year: "2nd Year",
    attendance: 58,
    gpa: 5.4,
    failed_subjects: 2,
    assignment_completion: 62,
    engagement_score: 48,
    risk: 87,
    level: "High",
    factor: "Attendance decline",
  },

  {
    id: "ST1087",
    name: "Priya Sharma",
    department: "Electronics",
    year: "3rd Year",
    attendance: 64,
    gpa: 5.8,
    failed_subjects: 1,
    assignment_completion: 68,
    engagement_score: 55,
    risk: 81,
    level: "High",
    factor: "Academic decline",
  },

  {
    id: "ST1132",
    name: "Rahul Kumar",
    department: "Computer Science",
    year: "1st Year",
    attendance: 76,
    gpa: 6.4,
    failed_subjects: 1,
    assignment_completion: 64,
    engagement_score: 63,
    risk: 64,
    level: "Medium",
    factor: "Assignments",
  },

  {
    id: "ST1189",
    name: "Divya Raj",
    department: "Mechanical",
    year: "2nd Year",
    attendance: 71,
    gpa: 6.7,
    failed_subjects: 0,
    assignment_completion: 74,
    engagement_score: 58,
    risk: 59,
    level: "Medium",
    factor: "Attendance",
  },

  {
    id: "ST1204",
    name: "Karthik S",
    department: "Information Technology",
    year: "2nd Year",
    attendance: 88,
    gpa: 8.1,
    failed_subjects: 0,
    assignment_completion: 91,
    engagement_score: 86,
    risk: 18,
    level: "Low",
    factor: "No major warning",
  },

  {
    id: "ST1218",
    name: "Ananya R",
    department: "Computer Science",
    year: "3rd Year",
    attendance: 91,
    gpa: 8.6,
    failed_subjects: 0,
    assignment_completion: 94,
    engagement_score: 90,
    risk: 12,
    level: "Low",
    factor: "No major warning",
  },
];


/* =========================================================
   TREND DATA
========================================================= */

const trendData = [
  { month: "Mar", risk: 14 },
  { month: "Apr", risk: 18 },
  { month: "May", risk: 16 },
  { month: "Jun", risk: 22 },
  { month: "Jul", risk: 19 },
  { month: "Aug", risk: 24 },
];


/* =========================================================
   APP
========================================================= */

function App() {

  const [page, setPage] = useState("Overview");

  const [students, setStudents] = useState(demoStudents);

  const [selectedStudent, setSelectedStudent] = useState(null);

  const [search, setSearch] = useState("");

  const [interventions, setInterventions] = useState([]);

  const [prediction, setPrediction] = useState(null);

  const [loading, setLoading] = useState(false);

  const [backendOnline, setBackendOnline] = useState(false);

  const [chatMessages, setChatMessages] = useState([
    {
      sender: "ai",
      text:
        "Hello! I'm EDUVIGIL AI. I can analyze student risk, identify warning signals, recommend interventions, and help prioritize students for counselor attention.",
    },
  ]);

  const [chatInput, setChatInput] = useState("");

  const [chatLoading, setChatLoading] = useState(false);


  const [form, setForm] = useState({
    attendance: 55,
    gpa: 5.5,
    failed_subjects: 2,
    assignment_completion: 60,
    engagement_score: 50,
  });


  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {

    checkBackend();
    loadStudents();
    loadInterventions();

  }, []);


  /* =======================================================
     BACKEND HEALTH
  ======================================================= */

  async function checkBackend() {

    try {

      const response = await fetch(`${API}/health`);

      setBackendOnline(response.ok);

    } catch {

      setBackendOnline(false);

    }
  }


  /* =======================================================
     LOAD STUDENTS
  ======================================================= */

  async function loadStudents() {

    try {

      const response = await fetch(`${API}/students`);

      if (response.ok) {

        const data = await response.json();

        if (data.students?.length) {

          setStudents(data.students);

        }

      }

    } catch {

      setStudents(demoStudents);

    }

  }


  /* =======================================================
     LOAD INTERVENTIONS
  ======================================================= */

  async function loadInterventions() {

    try {

      const response = await fetch(
        `${API}/interventions`
      );

      if (response.ok) {

        const data = await response.json();

        setInterventions(
          data.interventions || []
        );

      }

    } catch {

      setInterventions([]);

    }

  }


  /* =======================================================
     FORM CHANGE
  ======================================================= */

  function handleChange(e) {

    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: Number(value),
    }));

  }


  /* =======================================================
     ML PREDICTION
  ======================================================= */

  async function predictRisk() {

    setLoading(true);

    setPrediction(null);

    try {

      const response = await fetch(
        `${API}/predict`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(form),
        }
      );


      if (!response.ok) {

        throw new Error(
          "Prediction failed"
        );

      }


      const result =
        await response.json();


      setPrediction(result);

    } catch {

      alert(
        "Backend not connected. Start FastAPI first."
      );

    } finally {

      setLoading(false);

    }

  }


  /* =======================================================
     STUDENT VIEW
  ======================================================= */

  function viewStudent(student) {

    setSelectedStudent(student);

  }


  function closeStudent() {

    setSelectedStudent(null);

  }


  /* =======================================================
     CREATE INTERVENTION
  ======================================================= */

  async function createIntervention(
    studentId,
    action
  ) {

    try {

      const response =
        await fetch(
          `${API}/interventions`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              student_id: studentId,
              action,
              counselor: "Counselor",
            }),
          }
        );


      if (response.ok) {

        await loadInterventions();

        alert(
          "Intervention created successfully."
        );

      } else {

        alert(
          "Backend intervention endpoint is unavailable."
        );

      }

    } catch {

      alert(
        "Could not create intervention."
      );

    }

  }


  /* =======================================================
     GROQ AI ASSISTANT
  ======================================================= */

  async function sendChat() {

    if (!chatInput.trim()) return;

    const message =
      chatInput.trim();


    /* Add user message */

    setChatMessages(
      (previous) => [
        ...previous,

        {
          sender: "user",
          text: message,
        },
      ]
    );


    setChatInput("");

    setChatLoading(true);


    try {

      /*
       * IMPORTANT:
       * We now send the complete student
       * dataset to the FastAPI Groq endpoint.
       */

      const response =
        await fetch(
          `${API}/chat`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              message,
              students,
            }),
          }
        );


      if (!response.ok) {

        throw new Error(
          `Chat request failed: ${response.status}`
        );

      }


      const data =
        await response.json();


      setChatMessages(
        (previous) => [
          ...previous,

          {
            sender: "ai",
            text:
              data.reply ||
              "I couldn't generate a response.",
          },
        ]
      );


    } catch (error) {

      console.error(
        "AI Assistant error:",
        error
      );


      setChatMessages(
        (previous) => [
          ...previous,

          {
            sender: "ai",
            text:
              "I couldn't connect to EDUVIGIL AI. Please make sure the FastAPI backend and Groq API configuration are running correctly.",
          },
        ]
      );


    } finally {

      setChatLoading(false);

    }

  }


  /* =======================================================
     SEARCH
  ======================================================= */

  const filteredStudents =
    students.filter(
      (student) =>
        `${student.name} ${student.id} ${student.department} ${student.year}`
          .toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );


  /* =======================================================
     RISK DATA
  ======================================================= */

  const lowRiskCount =
    students.filter(
      (student) =>
        student.level === "Low"
    ).length;


  const mediumRiskCount =
    students.filter(
      (student) =>
        student.level === "Medium"
    ).length;


  const highRiskCount =
    students.filter(
      (student) =>
        student.level === "High"
    ).length;


  const riskData = [
    {
      name: "Low",
      value: lowRiskCount,
    },

    {
      name: "Medium",
      value: mediumRiskCount,
    },

    {
      name: "High",
      value: highRiskCount,
    },
  ];


  const highRiskStudents =
    students.filter(
      (student) =>
        student.level === "High"
    );


  const mediumRiskStudents =
    students.filter(
      (student) =>
        student.level === "Medium"
    );


  return (

    <div className="app">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            E
          </div>

          <div>

            <h2>
              EDUVIGIL
            </h2>

            <span>
              AI Student Success
            </span>

          </div>

        </div>


        <nav>

          <p className="nav-label">
            MAIN
          </p>


          <NavItem
            icon={
              <LayoutDashboard size={19} />
            }
            label="Overview"
            active={
              page === "Overview"
            }
            onClick={() => {

              setPage("Overview");
              setSelectedStudent(null);

            }}
          />


          <NavItem
            icon={
              <Users size={19} />
            }
            label="Students"
            active={
              page === "Students"
            }
            onClick={() => {

              setPage("Students");
              setSelectedStudent(null);

            }}
          />


          <NavItem
            icon={
              <ShieldAlert size={19} />
            }
            label="Risk Monitor"
            active={
              page === "Risk Monitor"
            }
            onClick={() => {

              setPage("Risk Monitor");
              setSelectedStudent(null);

            }}
          />


          <NavItem
            icon={
              <ClipboardCheck
                size={19}
              />
            }
            label="Interventions"
            active={
              page === "Interventions"
            }
            onClick={() => {

              setPage(
                "Interventions"
              );

              setSelectedStudent(
                null
              );

            }}
          />


          <NavItem
            icon={
              <BarChart3 size={19} />
            }
            label="Analytics"
            active={
              page === "Analytics"
            }
            onClick={() => {

              setPage("Analytics");
              setSelectedStudent(null);

            }}
          />


          <NavItem
            icon={
              <Bot size={19} />
            }
            label="AI Assistant"
            active={
              page === "AI Assistant"
            }
            onClick={() => {

              setPage(
                "AI Assistant"
              );

              setSelectedStudent(
                null
              );

            }}
          />


          <p className="nav-label settings-label">
            SYSTEM
          </p>


          <NavItem
            icon={
              <Settings size={19} />
            }
            label="Settings"
            active={
              page === "Settings"
            }
            onClick={() => {

              setPage("Settings");
              setSelectedStudent(null);

            }}
          />

        </nav>


        <div className="sidebar-bottom">

          <div className="demo-badge">

            <span
              className={`status-dot ${
                backendOnline
                  ? "online"
                  : "offline"
              }`}
            />

            {backendOnline
              ? "AI MODEL ONLINE"
              : "BACKEND OFFLINE"}

          </div>


          <div className="version">
            EDUVIGIL AI · v2.0
          </div>

        </div>

      </aside>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="main">

        {/* =================================================
            TOPBAR
        ================================================= */}

        <header className="topbar">

          <div>

            <h1>
              {page}
            </h1>

            <p>
              AI-powered student success
              and early-warning intelligence.
            </p>

          </div>


          <div className="top-actions">

            <div className="search">

              <Search size={17} />

              <input
                placeholder="Search students..."
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
              />

            </div>


            <button className="icon-button">

              <Bell size={19} />

              <span className="notification-dot" />

            </button>


            <div className="profile">

              <div className="avatar">
                C
              </div>

              <div>

                <strong>
                  Counselor
                </strong>

                <small>
                  Student Success Center
                </small>

              </div>

            </div>

          </div>

        </header>


        <section className="content">

          {/* =================================================
              STUDENT DETAIL
          ================================================= */}

          {selectedStudent ? (

            <StudentDetail
              student={
                selectedStudent
              }
              onBack={
                closeStudent
              }
              onIntervention={
                createIntervention
              }
            />

          ) : page === "Overview" ? (

            <Overview
              form={form}
              handleChange={
                handleChange
              }
              predictRisk={
                predictRisk
              }
              prediction={
                prediction
              }
              loading={loading}
              riskData={riskData}
              students={students}
              viewStudent={
                viewStudent
              }
              setPage={setPage}
            />

          ) : page === "Students" ? (

            <StudentsPage
              students={
                filteredStudents
              }
              viewStudent={
                viewStudent
              }
            />

          ) : page === "Risk Monitor" ? (

            <RiskMonitor
              highRiskStudents={
                highRiskStudents
              }
              mediumRiskStudents={
                mediumRiskStudents
              }
              viewStudent={
                viewStudent
              }
            />

          ) : page === "Interventions" ? (

            <InterventionsPage
              interventions={
                interventions
              }
            />

          ) : page === "Analytics" ? (

            <AnalyticsPage
              riskData={
                riskData
              }
              trendData={
                trendData
              }
              students={
                students
              }
            />

          ) : page === "AI Assistant" ? (

            <AIAssistant
              messages={
                chatMessages
              }
              input={
                chatInput
              }
              setInput={
                setChatInput
              }
              sendChat={
                sendChat
              }
              loading={
                chatLoading
              }
              students={
                students
              }
            />

          ) : (

            <SettingsPage
              backendOnline={
                backendOnline
              }
              checkBackend={
                checkBackend
              }
            />

          )}

        </section>

      </main>

    </div>
  );
}


/* =========================================================
   NAV ITEM
========================================================= */

function NavItem({
  icon,
  label,
  active,
  onClick,
}) {

  return (

    <button
      className={`nav-item ${
        active ? "active" : ""
      }`}
      onClick={onClick}
    >
      {icon}
      {label}
    </button>

  );
}


/* =========================================================
   OVERVIEW
========================================================= */

function Overview({
  form,
  handleChange,
  predictRisk,
  prediction,
  loading,
  riskData,
  students,
  viewStudent,
  setPage,
}) {

  return (

    <>

      <div className="welcome">

        <div>

          <span className="eyebrow">
            AI-POWERED EARLY WARNING SYSTEM
          </span>

          <h2>
            Good morning, Counselor 👋
          </h2>

          <p>
            Monitor warning signals and
            prioritize student support.
          </p>

        </div>


        <button
          className="primary-button"
          onClick={() =>
            setPage(
              "AI Assistant"
            )
          }
        >

          <Bot size={17} />

          AI Insights

        </button>

      </div>


      {/* ===================================================
          PREDICTION
      =================================================== */}

      <section className="card prediction-card">

        <div className="card-header">

          <div>

            <h3>
              <Brain size={20} />
              Live AI Dropout Risk Assessment
            </h3>

            <p>
              Generate a real-time prediction
              using the trained Random Forest model.
            </p>

          </div>

          <span className="live-badge">
            ● ML MODEL ONLINE
          </span>

        </div>


        <div className="prediction-form">

          <Input
            label="Attendance %"
            name="attendance"
            value={
              form.attendance
            }
            onChange={
              handleChange
            }
          />


          <Input
            label="GPA"
            name="gpa"
            value={form.gpa}
            onChange={
              handleChange
            }
            step="0.1"
          />


          <Input
            label="Failed Subjects"
            name="failed_subjects"
            value={
              form.failed_subjects
            }
            onChange={
              handleChange
            }
          />


          <Input
            label="Assignment %"
            name="assignment_completion"
            value={
              form.assignment_completion
            }
            onChange={
              handleChange
            }
          />


          <Input
            label="Engagement %"
            name="engagement_score"
            value={
              form.engagement_score
            }
            onChange={
              handleChange
            }
          />


          <button
            className="primary-button predict-button"
            onClick={
              predictRisk
            }
            disabled={
              loading
            }
          >

            <Sparkles size={17} />

            {loading
              ? "Analyzing..."
              : "Predict Dropout Risk"}

          </button>

        </div>


        {prediction && (

          <div className="prediction-result">

            <div className="prediction-score">

              <span>
                AI RISK SCORE
              </span>

              <strong>
                {
                  prediction.risk_score
                }%
              </strong>

              <small>
                {
                  prediction.prediction
                }
              </small>

            </div>


            <div className="prediction-level">

              <span
                className={`risk-badge ${
                  prediction.risk_level.toLowerCase()
                }`}
              >
                {
                  prediction.risk_level
                }{" "}
                Risk
              </span>


              <div className="prediction-status">

                <Activity size={17} />

                Random Forest
                prediction completed

              </div>

            </div>


            <div className="prediction-details">

              <div>

                <h4>
                  Risk Factors
                </h4>

                <ul>

                  {
                    prediction.risk_factors.map(
                      (
                        factor,
                        index
                      ) => (
                        <li
                          key={
                            index
                          }
                        >
                          {factor}
                        </li>
                      )
                    )
                  }

                </ul>

              </div>


              <div>

                <h4>
                  Recommended Actions
                </h4>

                <ul>

                  {
                    prediction.recommendations.map(
                      (
                        item,
                        index
                      ) => (
                        <li
                          key={
                            index
                          }
                        >
                          {item}
                        </li>
                      )
                    )
                  }

                </ul>

              </div>

            </div>

          </div>

        )}

      </section>


      {/* ===================================================
          STATS
      =================================================== */}

      <section className="stats-grid">

        <StatCard
          title="Total Students"
          value={
            students.length
          }
          subtitle="Active records"
          icon={
            <Users size={20} />
          }
          positive
        />


        <StatCard
          title="Low Risk"
          value={
            riskData[0].value
          }
          subtitle="Healthy students"
          icon={
            <CheckCircle2
              size={20}
            />
          }
          positive
        />


        <StatCard
          title="Medium Risk"
          value={
            riskData[1].value
          }
          subtitle="Monitor closely"
          icon={
            <AlertTriangle
              size={20}
            />
          }
        />


        <StatCard
          title="High Risk"
          value={
            riskData[2].value
          }
          subtitle="Need attention"
          icon={
            <ShieldAlert
              size={20}
            />
          }
          danger
        />

      </section>


      {/* ===================================================
          CHARTS
      =================================================== */}

      <section className="charts-grid">

        <div className="card chart-card">

          <div className="card-header">

            <div>

              <h3>
                Student Risk Distribution
              </h3>

              <p>
                Current risk classification
              </p>

            </div>

            <span className="live-badge">
              ● LIVE DATA
            </span>

          </div>


          <div className="pie-wrapper">

            <ResponsiveContainer
              width="55%"
              height={250}
            >

              <PieChart>

                <Pie
                  data={riskData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                >

                  {riskData.map(
                    (
                      entry,
                      index
                    ) => (

                      <Cell
                        key={
                          index
                        }
                        fill={[
                          "#22c55e",
                          "#f59e0b",
                          "#ef4444",
                        ][index]}
                      />

                    )
                  )}

                </Pie>

              </PieChart>

            </ResponsiveContainer>


            <div className="risk-legend">

              <LegendItem
                label="Low Risk"
                value={
                  riskData[0].value
                }
                className="low"
              />

              <LegendItem
                label="Medium Risk"
                value={
                  riskData[1].value
                }
                className="medium"
              />

              <LegendItem
                label="High Risk"
                value={
                  riskData[2].value
                }
                className="high"
              />

            </div>

          </div>

        </div>


        <div className="card chart-card">

          <div className="card-header">

            <div>

              <h3>
                Risk Trend
              </h3>

              <p>
                Average high-risk percentage
              </p>

            </div>

          </div>


          <ResponsiveContainer
            width="100%"
            height={250}
          >

            <LineChart
              data={
                trendData
              }
            >

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                domain={[
                  0,
                  30,
                ]}
              />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="risk"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{
                  r: 4,
                }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </section>


      {/* ===================================================
          PRIORITY
      =================================================== */}

      <section className="card table-card">

        <div className="card-header">

          <div>

            <h3>
              Priority Students
            </h3>

            <p>
              Students requiring counselor attention
            </p>

          </div>


          <button
            className="secondary-button"
            onClick={() =>
              setPage(
                "Students"
              )
            }
          >
            View All Students
          </button>

        </div>


        <StudentTable
          students={
            students.filter(
              (student) =>
                student.level !==
                "Low"
            )
          }
          viewStudent={
            viewStudent
          }
        />

      </section>


      <Footer />

    </>

  );
}


/* =========================================================
   STUDENTS PAGE
========================================================= */

function StudentsPage({
  students,
  viewStudent,
}) {

  return (

    <>

      <PageHeader
        eyebrow="STUDENT MANAGEMENT"
        title="Students"
        description="Search and inspect student academic risk profiles."
      />


      <div className="stats-grid">

        <StatCard
          title="Students Loaded"
          value={
            students.length
          }
          subtitle="Active records"
          icon={
            <Users size={20} />
          }
          positive
        />


        <StatCard
          title="High Risk"
          value={
            students.filter(
              (s) =>
                s.level ===
                "High"
            ).length
          }
          subtitle="Immediate attention"
          icon={
            <ShieldAlert
              size={20}
            />
          }
          danger
        />


        <StatCard
          title="Medium Risk"
          value={
            students.filter(
              (s) =>
                s.level ===
                "Medium"
            ).length
          }
          subtitle="Monitor closely"
          icon={
            <AlertTriangle
              size={20}
            />
          }
        />


        <StatCard
          title="Healthy"
          value={
            students.filter(
              (s) =>
                s.level ===
                "Low"
            ).length
          }
          subtitle="Low risk"
          icon={
            <CheckCircle2
              size={20}
            />
          }
          positive
        />

      </div>


      <section className="card table-card">

        <div className="card-header">

          <div>

            <h3>
              Student Directory
            </h3>

            <p>
              Click View to inspect
              the complete profile.
            </p>

          </div>

        </div>


        <StudentTable
          students={
            students
          }
          viewStudent={
            viewStudent
          }
        />

      </section>

    </>

  );
}


/* =========================================================
   RISK MONITOR
========================================================= */

function RiskMonitor({
  highRiskStudents,
  mediumRiskStudents,
  viewStudent,
}) {

  return (

    <>

      <PageHeader
        eyebrow="EARLY WARNING"
        title="Risk Monitor"
        description="Prioritize students based on AI-generated risk levels."
      />


      <div className="risk-monitor-grid">

        <div className="risk-big-card high-card">

          <ShieldAlert
            size={28}
          />

          <span>
            HIGH RISK
          </span>

          <strong>
            {
              highRiskStudents.length
            }
          </strong>

          <small>
            Immediate counselor
            attention
          </small>

        </div>


        <div className="risk-big-card medium-card">

          <AlertTriangle
            size={28}
          />

          <span>
            MEDIUM RISK
          </span>

          <strong>
            {
              mediumRiskStudents.length
            }
          </strong>

          <small>
            Continue monitoring
          </small>

        </div>

      </div>


      <section className="card table-card">

        <div className="card-header">

          <div>

            <h3>
              Students Requiring Attention
            </h3>

            <p>
              Highest priority cases
              identified by EDUVIGIL.
            </p>

          </div>

        </div>


        <StudentTable
          students={[
            ...highRiskStudents,
            ...mediumRiskStudents,
          ]}
          viewStudent={
            viewStudent
          }
        />

      </section>

    </>

  );
}


/* =========================================================
   INTERVENTIONS
========================================================= */

function InterventionsPage({
  interventions,
}) {

  return (

    <>

      <PageHeader
        eyebrow="COUNSELOR ACTIONS"
        title="Interventions"
        description="Track support actions taken for at-risk students."
      />


      <div className="stats-grid">

        <StatCard
          title="Total Interventions"
          value={
            interventions.length
          }
          subtitle="Tracked actions"
          icon={
            <ClipboardCheck
              size={20}
            />
          }
          positive
        />


        <StatCard
          title="Pending"
          value={
            interventions.filter(
              (x) =>
                x.status ===
                "Pending"
            ).length
          }
          subtitle="Need action"
          icon={
            <AlertTriangle
              size={20}
            />
          }
        />


        <StatCard
          title="In Progress"
          value={
            interventions.filter(
              (x) =>
                x.status ===
                "In Progress"
            ).length
          }
          subtitle="Currently active"
          icon={
            <Activity size={20} />
          }
        />


        <StatCard
          title="Completed"
          value={
            interventions.filter(
              (x) =>
                x.status ===
                "Completed"
            ).length
          }
          subtitle="Successfully handled"
          icon={
            <CheckCircle2
              size={20}
            />
          }
          positive
        />

      </div>


      <section className="card table-card">

        <div className="card-header">

          <div>

            <h3>
              Intervention Tracker
            </h3>

            <p>
              Monitor counselor actions
              and student support.
            </p>

          </div>

        </div>


        {interventions.length === 0 ? (

          <div className="empty-state">

            <ClipboardCheck
              size={40}
            />

            <h3>
              No interventions yet
            </h3>

            <p>
              Create an intervention
              from a student profile.
            </p>

          </div>

        ) : (

          <div className="intervention-list">

            {interventions.map(
              (item) => (

                <div
                  className="intervention-row"
                  key={
                    item.id
                  }
                >

                  <div className="intervention-icon">

                    <ClipboardCheck
                      size={18}
                    />

                  </div>


                  <div className="intervention-info">

                    <strong>
                      {
                        item.student
                      }
                    </strong>

                    <span>
                      {
                        item.student_id
                      }{" "}
                      ·{" "}
                      {
                        item.action
                      }
                    </span>

                  </div>


                  <span
                    className={`status-badge ${
                      item.status
                        ?.toLowerCase()
                        .replace(
                          " ",
                          "-"
                        )
                    }`}
                  >
                    {
                      item.status
                    }
                  </span>

                </div>

              )
            )}

          </div>

        )}

      </section>

    </>

  );
}


/* =========================================================
   ANALYTICS
========================================================= */

function AnalyticsPage({
  riskData,
  trendData,
  students,
}) {

  const total =
    students.length || 1;


  const highRate =
    (
      (riskData[2].value /
        total) *
      100
    ).toFixed(1);


  const lowRate =
    (
      (riskData[0].value /
        total) *
      100
    ).toFixed(1);


  return (

    <>

      <PageHeader
        eyebrow="DATA INTELLIGENCE"
        title="Analytics"
        description="Understand student risk patterns and institutional trends."
      />


      <div className="stats-grid">

        <StatCard
          title="Total Students"
          value={
            students.length
          }
          subtitle="Current population"
          icon={
            <Users size={20} />
          }
          positive
        />


        <StatCard
          title="High Risk Rate"
          value={`${highRate}%`}
          subtitle="Requires attention"
          icon={
            <TrendingUp
              size={20}
            />
          }
          danger
        />


        <StatCard
          title="Low Risk Rate"
          value={`${lowRate}%`}
          subtitle="Healthy population"
          icon={
            <CheckCircle2
              size={20}
            />
          }
          positive
        />


        <StatCard
          title="Risk Trend"
          value="+10%"
          subtitle="Since March"
          icon={
            <BarChart3
              size={20}
            />
          }
        />

      </div>


      <section className="charts-grid">

        <div className="card chart-card">

          <div className="card-header">

            <div>

              <h3>
                Risk Distribution
              </h3>

              <p>
                Current student classification
              </p>

            </div>

          </div>


          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <PieChart>

              <Pie
                data={
                  riskData
                }
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={4}
              >

                {riskData.map(
                  (
                    entry,
                    index
                  ) => (

                    <Cell
                      key={
                        index
                      }
                      fill={[
                        "#22c55e",
                        "#f59e0b",
                        "#ef4444",
                      ][index]}
                    />

                  )
                )}

              </Pie>

            </PieChart>

          </ResponsiveContainer>

        </div>


        <div className="card chart-card">

          <div className="card-header">

            <div>

              <h3>
                Six-Month Risk Trend
              </h3>

              <p>
                Average high-risk percentage
              </p>

            </div>

          </div>


          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <LineChart
              data={
                trendData
              }
            >

              <XAxis
                dataKey="month"
              />

              <YAxis />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="risk"
                stroke="#6366f1"
                strokeWidth={3}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </section>

    </>

  );
}


/* =========================================================
   AI ASSISTANT
========================================================= */

function AIAssistant({
  messages,
  input,
  setInput,
  sendChat,
  loading,
  students,
}) {

  return (

    <>

      <PageHeader
        eyebrow="ARTIFICIAL INTELLIGENCE"
        title="AI Assistant"
        description="Ask EDUVIGIL AI about student risk, warning signals and interventions."
      />


      <section className="card ai-card">

        <div className="ai-header">

          <div className="ai-avatar">

            <Bot size={25} />

          </div>


          <div>

            <strong>
              EDUVIGIL Intelligence
            </strong>

            <span>
              Groq AI Counselor Assistant ·{" "}
              {students.length} students in context
            </span>

          </div>

        </div>


        <div className="chat-area">

          {messages.map(
            (
              message,
              index
            ) => (

              <div
                key={
                  index
                }
                className={`chat-message ${
                  message.sender
                }`}
              >
                {message.text}
              </div>

            )
          )}


          {loading && (

            <div className="chat-message ai">

              <span>
                EDUVIGIL AI is analyzing student data...
              </span>

            </div>

          )}

        </div>


        <div className="chat-input">

          <input
            value={
              input
            }
            placeholder="Ask: Which students need immediate attention?"
            onChange={(e) =>
              setInput(
                e.target.value
              )
            }
            disabled={
              loading
            }
            onKeyDown={(e) => {

              if (
                e.key ===
                "Enter"
              ) {

                sendChat();

              }

            }}
          />


          <button
            className="primary-button"
            onClick={
              sendChat
            }
            disabled={
              loading ||
              !input.trim()
            }
          >

            {loading ? (

              <RefreshCw
                size={16}
                className="spin"
              />

            ) : (

              <Send size={16} />

            )}

          </button>

        </div>


        <div className="ai-suggestions">

          <button
            onClick={() =>
              setInput(
                "Which students need immediate attention?"
              )
            }
          >
            🔴 Who needs attention?
          </button>


          <button
            onClick={() =>
              setInput(
                "Explain the highest risk student's warning signals."
              )
            }
          >
            🧠 Explain highest risk
          </button>


          <button
            onClick={() =>
              setInput(
                "Recommend interventions for the high-risk students."
              )
            }
          >
            📋 Recommend interventions
          </button>

        </div>

      </section>

    </>

  );
}


/* =========================================================
   SETTINGS
========================================================= */

function SettingsPage({
  backendOnline,
  checkBackend,
}) {

  return (

    <>

      <PageHeader
        eyebrow="SYSTEM CONFIGURATION"
        title="Settings"
        description="EDUVIGIL system status and configuration."
      />


      <section className="card settings-card">

        <div className="setting-row">

          <div>

            <strong>
              FastAPI Backend
            </strong>

            <span>
              http://127.0.0.1:8000
            </span>

          </div>


          <span
            className={`status-badge ${
              backendOnline
                ? "completed"
                : "pending"
            }`}
          >
            {
              backendOnline
                ? "Online"
                : "Offline"
            }
          </span>

        </div>


        <div className="setting-row">

          <div>

            <strong>
              ML Model
            </strong>

            <span>
              Random Forest Classifier ·
              5 Features
            </span>

          </div>


          <span className="status-badge completed">
            Loaded
          </span>

        </div>


        <div className="setting-row">

          <div>

            <strong>
              Groq AI
            </strong>

            <span>
              Llama 3.3 70B Versatile
            </span>

          </div>


          <span className="status-badge completed">
            AI Enabled
          </span>

        </div>


        <div className="setting-row">

          <div>

            <strong>
              Model Status
            </strong>

            <span>
              Dropout early-warning
              prediction engine
            </span>

          </div>


          <button
            className="secondary-button"
            onClick={
              checkBackend
            }
          >

            <RefreshCw
              size={14}
            />

            Check Connection

          </button>

        </div>

      </section>

    </>

  );
}


/* =========================================================
   STUDENT DETAIL
========================================================= */

function StudentDetail({
  student,
  onBack,
  onIntervention,
}) {

  return (

    <>

      <button
        className="back-button"
        onClick={
          onBack
        }
      >

        <ArrowLeft
          size={17}
        />

        Back to Students

      </button>


      <div className="student-detail-header">

        <div className="big-student-avatar">

          {
            student.name.charAt(
              0
            )
          }

        </div>


        <div>

          <span className="eyebrow">
            STUDENT PROFILE
          </span>

          <h2>
            {
              student.name
            }
          </h2>

          <p>
            {
              student.id
            }{" "}
            ·{" "}
            {
              student.department
            }{" "}
            ·{" "}
            {
              student.year
            }
          </p>

        </div>


        <span
          className={`risk-badge large ${
            student.level.toLowerCase()
          }`}
        >

          {
            student.risk
          }% ·{" "}
          {
            student.level
          }{" "}
          Risk

        </span>

      </div>


      <section className="student-metrics">

        <Metric
          title="Attendance"
          value={`${student.attendance}%`}
        />

        <Metric
          title="GPA"
          value={
            student.gpa
          }
        />

        <Metric
          title="Failed Subjects"
          value={
            student.failed_subjects
          }
        />

        <Metric
          title="Assignments"
          value={`${student.assignment_completion}%`}
        />

        <Metric
          title="Engagement"
          value={`${student.engagement_score}%`}
        />

      </section>


      <div className="detail-grid">

        <section className="card detail-card">

          <h3>

            <Brain
              size={19}
            />

            AI Risk Assessment

          </h3>


          <div className="detail-risk">

            <strong>
              {
                student.risk
              }%
            </strong>

            <span>
              Current dropout risk
            </span>

          </div>


          <p>

            Primary warning signal:

            <strong>
              {" "}
              {
                student.factor
              }
            </strong>

          </p>

        </section>


        <section className="card detail-card">

          <h3>

            <ClipboardCheck
              size={19}
            />

            Recommended Intervention

          </h3>


          <p>

            EDUVIGIL recommends
            counselor follow-up
            based on the student's
            current risk profile.

          </p>


          <button
            className="primary-button"
            onClick={() =>
              onIntervention(
                student.id,
                "Counselor follow-up"
              )
            }
          >

            <Check
              size={16}
            />

            Create Intervention

          </button>

        </section>

      </div>

    </>

  );
}


/* =========================================================
   STUDENT TABLE
========================================================= */

function StudentTable({
  students,
  viewStudent,
}) {

  return (

    <div className="table-container">

      <table>

        <thead>

          <tr>

            <th>
              Student
            </th>

            <th>
              Department
            </th>

            <th>
              Year
            </th>

            <th>
              Risk
            </th>

            <th>
              Level
            </th>

            <th>
              Primary Factor
            </th>

            <th>
              Action
            </th>

          </tr>

        </thead>


        <tbody>

          {students.length === 0 ? (

            <tr>

              <td
                colSpan="7"
                style={{
                  textAlign:
                    "center",
                  padding:
                    "30px",
                }}
              >
                No students found.
              </td>

            </tr>

          ) : (

            students.map(
              (student) => (

                <tr
                  key={
                    student.id
                  }
                >

                  <td>

                    <div className="student-cell">

                      <div className="student-avatar">

                        {
                          student.name.charAt(
                            0
                          )
                        }

                      </div>


                      <div>

                        <strong>
                          {
                            student.name
                          }
                        </strong>

                        <small>
                          {
                            student.id
                          }
                        </small>

                      </div>

                    </div>

                  </td>


                  <td>
                    {
                      student.department
                    }
                  </td>


                  <td>
                    {
                      student.year
                    }
                  </td>


                  <td>

                    <strong
                      className={`risk-score ${
                        student.level ===
                        "Low"
                          ? "safe"
                          : ""
                      }`}
                    >
                      {
                        student.risk
                      }%
                    </strong>

                  </td>


                  <td>

                    <span
                      className={`risk-badge ${
                        student.level.toLowerCase()
                      }`}
                    >
                      {
                        student.level
                      }
                    </span>

                  </td>


                  <td>
                    {
                      student.factor
                    }
                  </td>


                  <td>

                    <button
                      className="view-button"
                      onClick={() =>
                        viewStudent(
                          student
                        )
                      }
                    >
                      View →
                    </button>

                  </td>

                </tr>

              )
            )

          )}

        </tbody>

      </table>

    </div>

  );
}


/* =========================================================
   INPUT
========================================================= */

function Input({
  label,
  name,
  value,
  onChange,
  step = "1",
}) {

  return (

    <div className="input-group">

      <label>
        {
          label
        }
      </label>

      <input
        type="number"
        name={name}
        value={value}
        onChange={
          onChange
        }
        step={step}
      />

    </div>

  );
}


/* =========================================================
   PAGE HEADER
========================================================= */

function PageHeader({
  eyebrow,
  title,
  description,
}) {

  return (

    <div className="page-header">

      <span className="eyebrow">
        {
          eyebrow
        }
      </span>

      <h2>
        {
          title
        }
      </h2>

      <p>
        {
          description
        }
      </p>

    </div>

  );
}


/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  subtitle,
  icon,
  positive,
  danger,
}) {

  return (

    <div className="stat-card">

      <div className="stat-top">

        <span className="stat-title">
          {
            title
          }
        </span>


        <div
          className={`stat-icon ${
            danger
              ? "danger"
              : ""
          }`}
        >
          {
            icon
          }
        </div>

      </div>


      <strong className="stat-value">
        {
          value
        }
      </strong>


      <span
        className={`stat-subtitle ${
          danger
            ? "danger-text"
            : ""
        }`}
      >

        {positive ? (

          <TrendingUp
            size={14}
          />

        ) : danger ? (

          <TrendingUp
            size={14}
          />

        ) : (

          <TrendingDown
            size={14}
          />

        )}

        {
          subtitle
        }

      </span>

    </div>

  );
}


/* =========================================================
   METRIC
========================================================= */

function Metric({
  title,
  value,
}) {

  return (

    <div className="metric-card">

      <span>
        {
          title
        }
      </span>

      <strong>
        {
          value
        }
      </strong>

    </div>

  );
}


/* =========================================================
   LEGEND
========================================================= */

function LegendItem({
  label,
  value,
  className,
}) {

  return (

    <div className="legend-item">

      <span
        className={`legend-dot ${className}`}
      />


      <span>
        {
          label
        }
      </span>


      <strong>
        {
          value
        }
      </strong>

    </div>

  );
}


/* =========================================================
   FOOTER
========================================================= */

function Footer() {

  return (

    <div className="footer-message">

      <div>

        <strong>
          EDUVIGIL AI
        </strong>

        <span>
          Predict Early · Intervene Smartly · Keep Students on Track
        </span>

      </div>


      <span className="synthetic">
        Prototype uses synthetic demonstration data
      </span>

    </div>

  );
}


export default App;