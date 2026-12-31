



import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
    // AUTHENTICATION STATES
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("careerCompassUser") || "null")
  );

  const [token, setToken] = useState(
    localStorage.getItem("careerCompassToken") || ""
  );

  const [authPage, setAuthPage] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  // SIGNUP EXTRA DETAILS
const [authCategory, setAuthCategory] = useState("Student");
const [authEducation, setAuthEducation] = useState("");
const [authExperience, setAuthExperience] = useState("");
const [authSkills, setAuthSkills] = useState("");
const [authInterests, setAuthInterests] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedCareer, setSelectedCareer] = useState("");
  const [skillGap, setSkillGap] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);
  // JOB ROLE EXPLORER STATES
  const [careerList, setCareerList] = useState([]);
  const [careerSearch, setCareerSearch] = useState("");
  const [selectedCareerDetails, setSelectedCareerDetails] = useState(null);
  const [careerLoading, setCareerLoading] = useState(false);
  const [careerError, setCareerError] = useState("");
  // MY PROFILE STATES
const [profileData, setProfileData] = useState(null);
const [profileLoading, setProfileLoading] = useState(false);
const [profileError, setProfileError] = useState("");
// EDIT PROFILE STATES
const [isEditingProfile, setIsEditingProfile] = useState(false);
const [profileSuccess, setProfileSuccess] = useState("");
const [profileSaving, setProfileSaving] = useState(false);

const [editProfile, setEditProfile] = useState({
  name: "",
  education: "",
  study_year: "",
  skills: "",
  interests: "",
});

  const [roadmapCareer, setRoadmapCareer] = useState("");
  const [learningDuration, setLearningDuration] = useState("3 months");
  const [dailyHours, setDailyHours] = useState("1 hour");
  const [skillLevel, setSkillLevel] = useState("Beginner");
  const [learningPreference, setLearningPreference] = useState("Mixed");
  const [roadmapResult, setRoadmapResult] = useState(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [completedTopics, setCompletedTopics] = useState({});
  const [history, setHistory] = useState([]);
  // LEARNING HUB STATES
const [hubMode, setHubMode] = useState("roadmap");

const [hubCareer, setHubCareer] = useState("");

const [hubTopic, setHubTopic] = useState("");

const [hubResources, setHubResources] = useState(null);

const [hubLoading, setHubLoading] = useState(false);
// FETCH LEARNING HUB RESOURCES
// FETCH LEARNING HUB RESOURCES
const handleLoadHubResources = async (topic) => {
  if (!topic) {
    setHubResources(null);
    return;
  }

  setHubLoading(true);
  setHubResources(null);

  try {
    const resourceSkill = topic.replace(
      /^Learn the fundamentals of\s+/i,
      ""
    ).trim();

    const response = await fetch(
      `https://ai-career-compass-2-0.onrender.com/learning-resources?skill=${encodeURIComponent(resourceSkill)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Unable to load resources.");
    }

    setHubResources(data);

  } catch (error) {
    console.error("LEARNING HUB ERROR:", error);
    setHubResources(null);
    alert(error.message || "Unable to load learning resources.");

  } finally {
    setHubLoading(false);
  }
};
  // LOAD HISTORY FOR THE LOGGED-IN USER
useEffect(() => {
  if (!user?.email) {
    setHistory([]);
    return;
  }

  const historyKey = `careerCompassHistory_${user.email.toLowerCase()}`;

  try {
    const savedHistory = JSON.parse(
      localStorage.getItem(historyKey) || "[]"
    );

    setHistory(savedHistory);
  } catch {
    setHistory([]);
  }
}, [user?.email]);


// LOAD CAREERS FOR JOB ROLE EXPLORER
useEffect(() => {
  if (activePage !== "Job Role Explorer") return;

  const fetchCareers = async () => {
    try {
      setCareerLoading(true);
      setCareerError("");

      const response = await fetch(
        `https://ai-career-compass-2-0.onrender.com/careers?q=${encodeURIComponent(careerSearch)}`
      );

      if (!response.ok) {
        throw new Error("Unable to load careers.");
      }

      const data = await response.json();
      setCareerList(data.careers || []);
    } catch (error) {
      setCareerError(error.message);
    } finally {
      setCareerLoading(false);
    }
  };

  fetchCareers();
}, [activePage, careerSearch]);

// ADD HISTORY ITEM
const addToHistory = (newEntry) => {
  if (!user?.email) return;

  const historyKey = `careerCompassHistory_${user.email.toLowerCase()}`;

  const updatedHistory = [newEntry, ...history];

  setHistory(updatedHistory);

  localStorage.setItem(
    historyKey,
    JSON.stringify(updatedHistory)
  );
};

 
  


 

// DELETE HISTORY ITEM
const deleteHistoryItem = (id) => {
  if (!user?.email) return;

  const historyKey = `careerCompassHistory_${user.email.toLowerCase()}`;

  const updatedHistory = history.filter(
    (item) => item.id !== id
  );

  setHistory(updatedHistory);

  localStorage.setItem(
    historyKey,
    JSON.stringify(updatedHistory)
  );
};


// VIEW HISTORY ITEM
const viewHistoryItem = (item) => {
  setSkills(item.skills || "");

  if (item.type === "Career Recommendations") {
    setRecommendations(item.result || []);
    setSubmitted(true);
    setActivePage("Career Recommendations");
  }

  else if (item.type === "Skill Gap Analysis") {
    setSkillGap(item.result);
    setSelectedCareer(item.career);
    setActivePage("Skill Gap Analysis");
  }

  else if (item.type === "Learning Roadmap") {
    setRoadmapResult(item.result);
    setRoadmapCareer(item.career);
    setActivePage("Learning Roadmap");
  }
};


 
 const menuItems = [
  "Dashboard",
  "Career Recommendations",
  "Job Role Explorer",
  "Skill Gap Analysis",
  "Learning Roadmap",
  "Learning Hub",
  "My History",
];
  // CAREER RECOMMENDATIONS

  const handleSubmit = async () => {
    if (!skills.trim() || !interests.trim()) {
      alert("Please enter your skills and interests.");
      return;
    }

    try {
      const response = await fetch(
        "https://ai-career-compass-2-0.onrender.com/recommend",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            skills: skills,
            interests: interests,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Backend recommendation request failed."
        );
      }

      setRecommendations(data.recommendations || []);
      setSubmitted(true);
      addToHistory({
        type: "Career Recommendations",
        skills: skills,
        interests: interests,
        result: data.recommendations || [],
});

      console.log("Recommendations:", data.recommendations);

    } catch (error) {
      console.error("RECOMMENDATION ERROR:", error);
      alert(error.message || "Unable to generate recommendations.");
    }
  };

  // LEARNING ROADMAP

  const handleGenerateRoadmap = async () => {
    if (!roadmapCareer) {
      alert("Please select a career.");
      return;
    }

    setRoadmapLoading(true);
    setRoadmapResult(null);

    try {
      const isRecommended = recommendations.some(
        (item) => item.career === roadmapCareer
      );

      const response = await fetch(
        "https://ai-career-compass-2-0.onrender.com/generate-roadmap",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            skills: skills,
            career: roadmapCareer,
            duration: learningDuration,
            daily_hours: dailyHours,
            skill_level: skillLevel,
            learning_preference: learningPreference,
            is_recommended: isRecommended,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.message ||
          `Request failed: ${response.status}`
        );
      }

      console.log("ROADMAP API RESPONSE:", data);

      setRoadmapResult(data);
      addToHistory({
        type: "Learning Roadmap",
        skills: skills,
        career: roadmapCareer,
        duration: learningDuration,
        result: data,
});

    } catch (error) {
      console.error("ROADMAP ERROR:", error);
      alert(error.message || "Unable to generate roadmap.");
    } finally {
      setRoadmapLoading(false);
    }
  };

  // SKILL GAP ANALYSIS

  const handleSkillGap = async (career) => {
    if (!skills.trim() || !career.trim()) {
      alert("Please enter your skills and select a career.");
      return;
    }

    setGapLoading(true);
    setSkillGap(null);
    setSelectedCareer(career);

    try {
      const response = await fetch(
        "https://ai-career-compass-2-0.onrender.com/skill-gap",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            skills: skills,
            interests: career,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Skill gap analysis failed."
        );
      }

      if (data.error) {
        throw new Error(data.error);
      }

      console.log("SKILL GAP RESULT:", data);

      setSkillGap(data);
      addToHistory({
        type: "Skill Gap Analysis",
        skills: skills,
        career: career,
        result: data,
});

    } catch (error) {
      console.error("SKILL GAP ERROR:", error);
      alert(error.message || "Unable to analyse skills.");
    } finally {
      setGapLoading(false);
    }
  };
  // FETCH SELECTED CAREER DETAILS
const fetchCareerDetails = async (careerName) => {
  try {
    setCareerLoading(true);
    setCareerError("");
    setSelectedCareerDetails(null);

    const response = await fetch(
      `https://ai-career-compass-2-0.onrender.com/career/${encodeURIComponent(careerName)}`
    );

    if (!response.ok) {
      throw new Error("Unable to load career details.");
    }

    const data = await response.json();
    setSelectedCareerDetails(data);

  } catch (error) {
    setCareerError(error.message);
  } finally {
    setCareerLoading(false);
  }
};
  // LOGIN AND SIGNUP HANDLER
  const handleAuth = async () => {
    setAuthError("");

    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Please enter your email and password.");
      return;
    }

    if (authPage === "signup" && !authName.trim()) {
      setAuthError("Please enter your name.");
      return;
    }

    setAuthLoading(true);

    try {
      const endpoint =
        authPage === "signup" ? "/signup" : "/login";

const body =
  authPage === "signup"
    ? {
        name: authName.trim(),
        email: authEmail.trim(),
        password: authPassword,
        user_category: authCategory,
        education: authEducation.trim(),
        experience_level: authExperience,
        skills: authSkills.trim(),
        interests: authInterests.trim(),
      }
    : {
        email: authEmail.trim(),
        password: authPassword,
      };

      const response = await fetch(
        `https://ai-career-compass-2-0.onrender.com${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Authentication failed.");
      }

      localStorage.setItem("careerCompassToken", data.access_token);
      localStorage.setItem("careerCompassUser", JSON.stringify(data.user));

      setToken(data.access_token);
      setUser(data.user);
      setAuthPassword("");
      setActivePage("Dashboard");

    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  };

// SHOW LOGIN / SIGNUP SCREEN
if (!user || !token) {
  return (
    <div className="auth-page">
      <div className="auth-card">

        <h1>🎯 CareerCompass</h1>

        <h2>
          {authPage === "login"
            ? "Welcome Back!"
            : "Create Your Account"}
        </h2>

        <p>
          {authPage === "login"
            ? "Login to continue your career journey."
            : "Sign up to start your career journey."}
        </p>

        {authPage === "signup" && (
          <>
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label>User Category</label>
              <select
                value={authCategory}
                onChange={(e) => setAuthCategory(e.target.value)}
              >
                <option value="Student">Student</option>
                <option value="Graduate">Graduate</option>
                <option value="Working Professional">
                  Working Professional
                </option>
                <option value="Career Switcher">
                  Career Switcher
                </option>
              </select>
            </div>

            <div className="auth-field">
              <label>Education</label>
              <input
                type="text"
                placeholder="e.g. B.Tech IT"
                value={authEducation}
                onChange={(e) => setAuthEducation(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label>Experience Level</label>
              <select
                value={authExperience}
                onChange={(e) => setAuthExperience(e.target.value)}
              >
                <option value="">Select Experience Level</option>
                <option value="Fresher">Fresher</option>
                <option value="Less than 1 year">
                  Less than 1 year
                </option>
                <option value="1-3 years">1–3 years</option>
                <option value="3-5 years">3–5 years</option>
                <option value="5+ years">5+ years</option>
              </select>
            </div>

            <div className="auth-field">
              <label>Current Skills</label>
              <input
                type="text"
                placeholder="e.g. Python, SQL"
                value={authSkills}
                onChange={(e) => setAuthSkills(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label>Career Interests</label>
              <input
                type="text"
                placeholder="e.g. AI, Data Science"
                value={authInterests}
                onChange={(e) => setAuthInterests(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="auth-field">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email address"
            value={authEmail}
            onChange={(e) => setAuthEmail(e.target.value)}
          />
        </div>

        <div className="auth-field">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
          />
        </div>

        {authError && (
          <p className="auth-error">{authError}</p>
        )}

        <button
          onClick={handleAuth}
          disabled={authLoading}
        >
          {authLoading
            ? "Please wait..."
            : authPage === "login"
            ? "Login"
            : "Create My Account"}
        </button>

        <p>
          {authPage === "login"
            ? "Don't have an account?"
            : "Already have an account?"}
        </p>

        <button
          className="auth-switch"
          onClick={() => {
            setAuthPage(
              authPage === "login" ? "signup" : "login"
            );
            setAuthError("");
          }}
        >
          {authPage === "login" ? "Sign Up" : "Login"}
        </button>

      </div>
    </div>
  );
}

// LOGOUT HANDLER
const handleLogout = () => {
  localStorage.removeItem("careerCompassToken");
  localStorage.removeItem("careerCompassUser");

  setToken("");
  setUser(null);
  setAuthPage("login");
  setAuthPassword("");
  setActivePage("Dashboard");
};
// FETCH USER PROFILE
const fetchUserProfile = async () => {
  setProfileLoading(true);
  setProfileError("");

  try {
    const response = await fetch(
      "https://ai-career-compass-2-0.onrender.com/profile",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Unable to load profile.");
    }

    setProfileData(data);
  } catch (error) {
    setProfileError(error.message);
  } finally {
    setProfileLoading(false);
  }
};
// SAVE UPDATED PROFILE
const handleSaveProfile = async () => {
  setProfileSaving(true);
  setProfileError("");
  setProfileSuccess("");

  try {
    const response = await fetch(
      "https://ai-career-compass-2-0.onrender.com/profile",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editProfile),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Unable to update profile.");
    }

    setProfileData(data.profile);
    setIsEditingProfile(false);
    setProfileSuccess("Profile updated successfully!");

  } catch (error) {
    setProfileError(error.message);
  } finally {
    setProfileSaving(false);
  }
};

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">
        <h2>✦ CareerCompass</h2>

        <p className="menu-label">MENU</p>

        {menuItems.map((item) => (
          <button
            key={item}
            className={
              activePage === item
                ? "menu-item active"
                : "menu-item"
            }
            onClick={() => {
              setActivePage(item);
              setSubmitted(false);
            }}
          >
            {item}
          </button>
        ))}
        <button
          className="menu-item logout-button"
          onClick={handleLogout}
>
  🚪 Logout
</button>
<div className="user-info">
</div>
        <div className="sidebar-bottom">
          <p>AI Powered Career Guidance</p>
          <span>Version 2.0</span>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="welcome">WELCOME TO YOUR FUTURE</p>
            <h1>{activePage}</h1>
          </div>

          <button
  className="profile"
  onClick={() => {
  setActivePage("My Profile");
  fetchUserProfile();
}}
  title="View My Profile"
>
  {user?.name
    ? user.name.trim().substring(0, 2).toUpperCase()
    : "👤"}
</button>
        </header>

        {/* DASHBOARD */}

        {activePage === "Dashboard" && (
          <>
            <section className="hero">
              <div>
                <span className="tag">
                  ✦ AI CAREER INTELLIGENCE
                </span>

                <h2>Discover Your Next Career Move.</h2>

                <p>
                  Explore career opportunities, identify skill gaps,
                  and build a roadmap towards your dream career.
                </p>

                <button
                  className="primary-btn"
                  onClick={() =>
                    setActivePage("Career Recommendations")
                  }
                >
                  Explore Careers →
                </button>
              </div>

              <div className="hero-icon">✧</div>
            </section>

            <section className="stats">
              <div className="stat-card">
                <span>Career Matches</span>
                <h2>207+</h2>
                <p>Career opportunities</p>
              </div>

              <div className="stat-card">
                <span>Skill Analysis</span>
                <h2>AI</h2>
                <p>Personalized insights</p>
              </div>

              <div className="stat-card">
                <span>Learning Plan</span>
                <h2>01</h2>
                <p>Your growth journey</p>
              </div>
            </section>

            <section className="bottom-section">
              <h2>Your Career Journey Starts Here</h2>

              <p>
                Make informed career decisions with intelligent
                recommendations and personalized skill analysis.
              </p>
            </section>
          </>
        )}
        
{/* MY PROFILE PAGE */}
{activePage === "My Profile" && (
  <section className="profile-page">
    <div className="profile-heading">
      <div>
        <span className="tag">✦ YOUR PERSONAL SPACE</span>
        <h2>My Profile</h2>
        <p>Manage your personal and career information.</p>
      </div>
    </div>

    {profileLoading && <p>Loading your profile...</p>}

    {profileError && (
      <p className="auth-error">{profileError}</p>
    )}

    {profileData && !profileLoading && (
      <>
        <div className="profile-banner">
          <div className="profile-avatar">
            {profileData.name?.trim().substring(0, 2).toUpperCase()}
          </div>

          <div className="profile-identity">
            <h2>{profileData.name}</h2>
            <p>✉ {profileData.email}</p>
            <span>CareerCompass Member</span>
          </div>
          <button
  className="edit-profile-btn"
  onClick={() => {
    setEditProfile({
  name: profileData.name || "",
  user_category: profileData.user_category || "",
  education: profileData.education || "",
  study_year: profileData.study_year || "",
  experience_level: profileData.experience_level || "",
  skills: profileData.skills || "",
  interests: profileData.interests || "",
});

    setIsEditingProfile(true);
    setProfileError("");
    setProfileSuccess("");
  }}
>
  ✏️ Edit Profile
</button>
        </div>
        {/* EDIT PROFILE FORM */}
{isEditingProfile && (
  <div className="edit-profile-card">
    <h3>Edit Your Information</h3>

    <label>Full Name</label>
    <input
      value={editProfile.name}
      onChange={(e) =>
        setEditProfile({
          ...editProfile,
          name: e.target.value,
        })
      }
    />

    <label>Education</label>
    <input
      value={editProfile.education}
      onChange={(e) =>
        setEditProfile({
          ...editProfile,
          education: e.target.value,
        })
      }
    />

    <label>Study Year</label>
    <input
      value={editProfile.study_year}
      onChange={(e) =>
        setEditProfile({
          ...editProfile,
          study_year: e.target.value,
        })
      }
    />

    <label>Technical Skills</label>
    <textarea
      value={editProfile.skills}
      onChange={(e) =>
        setEditProfile({
          ...editProfile,
          skills: e.target.value,
        })
      }
    />

    <label>Career Interests</label>
    <textarea
      value={editProfile.interests}
      onChange={(e) =>
        setEditProfile({
          ...editProfile,
          interests: e.target.value,
        })
      }
    />

    {profileError && (
      <p className="auth-error">{profileError}</p>
    )}

    <button
      className="save-profile-btn"
      onClick={handleSaveProfile}
      disabled={profileSaving}
    >
      {profileSaving ? "Saving..." : "Save Changes"}
    </button>

    <button
      className="cancel-profile-btn"
      onClick={() => setIsEditingProfile(false)}
    >
      Cancel
    </button>
  </div>
)}

{profileSuccess && (
  <p className="profile-success">{profileSuccess}</p>
)}

        <div className="profile-section-title">
          <h3>Personal Information</h3>
          <p>Your registered academic details</p>
        </div>


<div className="profile-grid">

  {/* USER CATEGORY */}
  <div className="profile-info-card">
    <div className="info-icon">👤</div>
    <div>
      <label>User Category</label>
      <h3>{profileData.user_category || "Not provided"}</h3>
    </div>
  </div>

  {/* EDUCATION */}
  <div className="profile-info-card">
    <div className="info-icon">🎓</div>
    <div>
      <label>Education</label>
      <h3>{profileData.education || "Not provided"}</h3>
    </div>
  </div>

  {/* EXPERIENCE LEVEL */}
  <div className="profile-info-card">
    <div className="info-icon">💼</div>
    <div>
      <label>Experience Level</label>
      <h3>{profileData.experience_level || "Not provided"}</h3>
    </div>
  </div>

  {/* STUDY YEAR */}
  <div className="profile-info-card">
    <div className="info-icon">📚</div>
    <div>
      <label>Study Year</label>
      <h3>{profileData.study_year || "Not provided"}</h3>
    </div>
  </div>

  {/* TECHNICAL SKILLS */}
  <div className="profile-info-card">
    <div className="info-icon">💻</div>
    <div>
      <label>Technical Skills</label>
      <h3>{profileData.skills || "Not provided"}</h3>
    </div>
  </div>

  {/* CAREER INTERESTS */}
  <div className="profile-info-card">
    <div className="info-icon">🚀</div>
    <div>
      <label>Career Interests</label>
      <h3>{profileData.interests || "Not provided"}</h3>
    </div>
  </div>

</div>

      </>
    )}
  </section>
)}


{/* JOB ROLE EXPLORER */}

{activePage === "Job Role Explorer" && (
  <section className="bottom-section">
    <h2>Explore IT Career Roles</h2>

    <p>
      Discover different IT careers, their descriptions,
      required skills and certifications.
    </p>

    <input
      type="text"
      placeholder="Search career roles..."
      value={careerSearch}
      onChange={(e) => {
        setCareerSearch(e.target.value);
        setSelectedCareerDetails(null);
      }}
    />

    {careerLoading && <p>Loading careers...</p>}

    {careerError && <p>{careerError}</p>}

    {!selectedCareerDetails && (
      <div className="stats">
        {careerList.map((career, index) => (
          <div className="stat-card" key={index}>
            <h3>{career.career}</h3>

            <button
              className="primary-btn"
              onClick={() => fetchCareerDetails(career.career)}
            >
              View Details →
            </button>
          </div>
        ))}
      </div>
    )}

    {selectedCareerDetails && (
      <div className="stat-card">
        <h2>{selectedCareerDetails.career}</h2>

        <h3>Career Description</h3>
        <p>{selectedCareerDetails.description || "Not available"}</p>

        <h3>Required Skills</h3>
        <p>{selectedCareerDetails.skills || "Not available"}</p>

        <h3>Certifications</h3>
        <p>{selectedCareerDetails.certifications || "Not available"}</p>

        <button
          className="primary-btn"
          onClick={() => setSelectedCareerDetails(null)}
        >
          ← Back to Careers
        </button>
      </div>
    )}
  </section>
)}


        {/* CAREER RECOMMENDATIONS */}

        {activePage === "Career Recommendations" && (
          <section className="career-form">

            <span className="tag">
              ✦ PERSONALIZED CAREER DISCOVERY
            </span>

            <h2>Find Your Career Match</h2>

            <p>
              Tell us about your skills and interests to explore
              suitable career opportunities.
            </p>

            <label>Your Technical Skills</label>

            <textarea
              placeholder="Example: Python, SQL, Machine Learning, Data Analysis"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />

            <label>Your Career Interests</label>

            <textarea
              placeholder="Example: Artificial Intelligence, Data Science, Web Development"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
            />

            <button
              className="primary-btn"
              onClick={handleSubmit}
            >
              Find My Career Matches →
            </button>

            {submitted && recommendations.length > 0 && (
              <section className="recommendation-results">

                <h2>Your Top 5 Career Matches</h2>

                {recommendations.map((item, index) => (
                  <div
                    className="recommendation-card"
                    key={index}
                  >
                    <h3>
                      {index + 1}. {item.career}
                    </h3>

                    <p>
                      Match Score: {item.match_score}%
                    </p>

                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${item.match_score}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}

              </section>
            )}

          </section>
        )}

        
{/* SKILL GAP ANALYSIS */}

{activePage === "Skill Gap Analysis" && (
  <section className="career-form skill-gap-page">

    <span className="tag">
      ✦ PERSONALIZED SKILL ANALYSIS
    </span>

    <h2>Discover Your Skill Gaps</h2>

    <p>
      Understand your current skills and discover what you need
      to learn for your dream career.
    </p>

    {/* CAREER SELECTION */}

    <div className="gap-selection-card">

      <h3>Choose Your Career Goal</h3>

      <button
        className="primary-btn"
        onClick={() => {
          const topCareer = recommendations[0]?.career;

          if (topCareer) {
            setSelectedCareer(topCareer);
            handleSkillGap(topCareer);
          } else {
            alert("Please get your career recommendations first.");
          }
        }}
        disabled={gapLoading || !recommendations.length}
      >
        Analyse My Top Recommended Career →
      </button>

      <div className="gap-selection-divider">
        <span>OR EXPLORE ANOTHER CAREER</span>
      </div>

      <select
        value={selectedCareer}
        onChange={(e) => setSelectedCareer(e.target.value)}
      >
        <option value="">Select a career</option>

        {[...new Set(recommendations.map((item) => item.career))].map(
          (career) => (
            <option key={career} value={career}>
              {career}
            </option>
          )
        )}
      </select>

      <button
        className="primary-btn"
        onClick={() => handleSkillGap(selectedCareer)}
        disabled={!selectedCareer || gapLoading}
      >
        {gapLoading ? "Analysing..." : "Analyse Selected Career →"}
      </button>

    </div>

    {/* LOADING */}

    {gapLoading && (
      <div className="gap-loading">
        <div className="gap-loader"></div>
        <p>Analysing your career skills...</p>
      </div>
    )}

    {/* SKILL GAP RESULTS */}

    {skillGap && !gapLoading && (() => {

      const matched = skillGap.matched_skills || [];
      const missing = skillGap.missing_skills || [];

      const percentage = Math.max(
        0,
        Math.min(100, Number(skillGap.match_percentage) || 0)
      );
      // LEARNING HUB STUDY LESSONS

const studyLessons = {
  "AI Strategy": {
    title: "Introduction to AI Strategy",

    description:
      "AI Strategy is a plan that explains how an organization can use Artificial Intelligence to achieve its goals.",

    sections: [
      {
        heading: "1. What is AI Strategy?",
        content:
          "AI Strategy is the process of identifying business problems that can be solved using Artificial Intelligence. It helps organizations plan, develop and implement AI solutions."
      },
      {
        heading: "2. Importance of AI Strategy",
        points: [
          "Improves decision-making.",
          "Automates repetitive tasks.",
          "Increases productivity.",
          "Helps organizations understand customer needs.",
          "Supports innovation."
        ]
      },
      {
        heading: "3. Key Components",
        points: [
          "Business Goals – Identify organizational goals.",
          "Data Strategy – Collect and manage useful data.",
          "AI Technology – Select suitable AI technologies.",
          "Implementation – Develop and deploy AI solutions.",
          "Evaluation – Measure performance and improve the system."
        ]
      },
      {
        heading: "4. Practical Example",
        content:
          "An online shopping company can use AI to recommend products based on customer interests and previous purchases."
      }
    ]
  }
};

      return (

        <div className="gap-dashboard">

          {/* CAREER HEADER */}

          <div className="gap-hero">
            <span>YOUR CAREER READINESS REPORT</span>

            <h2>{skillGap.career}</h2>

            <p>
              Your current skill assessment and improvement areas.
            </p>
          </div>

          {/* OVERVIEW CARDS */}

          <div className="gap-stats-grid">

            <div className="gap-stat-card">
              <span>🎯 Skill Match</span>
              <h2>{percentage}%</h2>
              <p>Career readiness score</p>
            </div>

            <div className="gap-stat-card">
              <span>✅ Matched Skills</span>
              <h2>{matched.length}</h2>
              <p>Skills you already have</p>
            </div>

            <div className="gap-stat-card">
              <span>📚 Skills to Develop</span>
              <h2>{missing.length}</h2>
              <p>Skills to improve</p>
            </div>

          </div>

          {/* PROGRESS */}

          <div className="gap-progress-card">

            <div className="gap-heading">
              <div>
                <span>YOUR PROGRESS</span>
                <h3>Career Skill Match</h3>
              </div>

              <strong>{percentage}%</strong>
            </div>

            <div className="gap-progress-track">
              <div
                className="gap-progress-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <p>
              {matched.length} matched skills out of{" "}
              {matched.length + missing.length} required skills.
            </p>

          </div>

          {/* SKILL BREAKDOWN */}

          <div className="gap-breakdown-grid">

            <div className="gap-skill-card">

              <div className="gap-card-heading">
                <span>✓</span>
                <div>
                  <h3>Skills You Have</h3>
                  <p>Your existing strengths</p>
                </div>
              </div>

              <div className="gap-skill-list">

                {matched.length > 0 ? (
                  matched.map((skill, index) => (
                    <span className="gap-matched-tag" key={index}>
                      ✓ {skill}
                    </span>
                  ))
                ) : (
                  <p>No matching skills found yet.</p>
                )}

              </div>

            </div>

            <div className="gap-skill-card">

              <div className="gap-card-heading">
                <span>↗</span>
                <div>
                  <h3>Skills to Develop</h3>
                  <p>Your learning opportunities</p>
                </div>
              </div>

              <div className="gap-skill-list">

                {missing.length > 0 ? (
                  missing.map((skill, index) => (
                    <span className="gap-missing-tag" key={index}>
                      + {skill}
                    </span>
                  ))
                ) : (
                  <p>Congratulations! No skill gaps found.</p>
                )}

              </div>

            </div>

          </div>

          {/* NEXT STEP */}

          <div className="gap-next-step">

            <span>🚀 YOUR NEXT STEP</span>

            <h3>Turn Your Skill Gaps Into Strengths</h3>

            <p>
              Focus on developing your missing skills through
              structured learning and practical projects.
            </p>

            <button
              className="primary-btn"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                setActivePage("Learning Roadmap");
              }}
            >
              Explore My Learning Roadmap →
            </button>

          </div>

        </div>
      );

    })()}

  </section>
)}

        {/* MY HISTORY */}

        
{activePage === "My History" && (
  <section className="career-form history-page">

    <span className="tag">
      ✦ YOUR CAREER JOURNEY
    </span>

    <h2>My Activity History</h2>

    <p>
      View your previous career recommendations,
      skill gap analyses and learning roadmaps.
    </p>

    <div className="stats">

      <div className="stat-card">
        <span>Total Activities</span>
        <h2>{history.length}</h2>
      </div>

      <div className="stat-card">
        <span>Career Recommendations</span>
        <h2>
          {history.filter(item =>
            item.type === "Career Recommendations"
          ).length}
        </h2>
      </div>

      <div className="stat-card">
        <span>Learning Roadmaps</span>
        <h2>
          {history.filter(item =>
            item.type === "Learning Roadmap"
          ).length}
        </h2>
      </div>

    </div>

    {history.length === 0 ? (
      <div className="recommendation-card">
        <h3>No History Yet</h3>
        <p>
          Your activities will appear here after
          you generate your first result.
        </p>
      </div>
    ) : (

      <div className="history-list">

        {history.map((item) => (
          <div
            className="recommendation-card"
            key={item.id}
            style={{ marginBottom: "20px" }}
          >

            <span className="tag">
              {item.type}
            </span>

            <h3>
              {item.career ||
                (item.type === "Career Recommendations"
                  ? "Career Discovery"
                  : "Career Activity")}
            </h3>

            <p>📅 {item.date}</p>

            <p>
              <strong>Your Skills:</strong>{" "}
              {item.skills || "Not available"}
            </p>

            {item.type === "Career Recommendations" && (
              <p>
                <strong>Interests:</strong>{" "}
                {item.interests}
              </p>
            )}

            {item.type === "Learning Roadmap" && (
              <p>
                <strong>Duration:</strong>{" "}
                {item.duration}
              </p>
            )}

            <details>
              <summary>View Activity Details</summary>

              {item.type === "Career Recommendations" && (
                <ul>
                  {(item.result || []).map((career, index) => (
                    <li key={index}>
                      {career.career} – {career.match_score}%
                    </li>
                  ))}
                </ul>
              )}

              {item.type === "Skill Gap Analysis" && (
                <div>
                  <p>
                    Match: {item.result?.match_percentage ?? 0}%
                  </p>

                  <p>
                    Matched Skills:{" "}
                    {(item.result?.matched_skills || []).join(", ") || "None"}
                  </p>

                  <p>
                    Missing Skills:{" "}
                    {(item.result?.missing_skills || []).join(", ") || "None"}
                  </p>
                </div>
              )}

              {item.type === "Learning Roadmap" && (
                <div>
                  <p>
                    Modules: {item.result?.modules?.length || 0}
                  </p>

                  <p>
                    Estimated Hours:{" "}
                    {item.result?.estimated_total_hours ?? "N/A"}
                  </p>
                </div>
              )}

            </details>

            <div
              style={{
                display: "flex",
                gap: "12px",
                marginTop: "15px"
              }}
            >


<button
  type="button"
  className="primary-btn"
  onClick={() => {
    alert("View button clicked!");
    viewHistoryItem(item);
  }}
>
  View Again
</button>

<button
  type="button"
  className="primary-btn"
  onClick={() => {
    alert("Delete button clicked!");
    if (window.confirm("Delete this activity?")) {
      deleteHistoryItem(item.id);
    }
  }}
>
  Delete
</button>

            </div>

          </div>
        ))}

      </div>
    )}

  </section>
)}


      
{/* LEARNING ROADMAP */}

{activePage === "Learning Roadmap" && (
  <section className="career-form roadmap-page">

    <span className="tag">
      ✦ PERSONALIZED LEARNING PATH
    </span>

    <h2>Build Your Learning Roadmap</h2>

    <p>
      Customize your learning journey based on your career goals.
    </p>

    <label>Select Your Career</label>

    <select
      value={roadmapCareer}
      onChange={(e) => {
        setRoadmapCareer(e.target.value);
        setRoadmapResult(null);
        setCompletedTopics({});
      }}
    >
      <option value="">Select a career</option>

      {recommendations.map((item) => (
        <option key={item.career} value={item.career}>
          {item.career}
        </option>
      ))}
    </select>

    <label>Learning Duration</label>

    <select
      value={learningDuration}
      onChange={(e) => {
        setLearningDuration(e.target.value);
        setRoadmapResult(null);
      }}
    >
      <option>1 month</option>
      <option>3 months</option>
      <option>6 months</option>
      <option>9 months</option>
      <option>12 months</option>
    </select>

    <label>Daily Available Learning Time</label>

    <select
      value={dailyHours}
      onChange={(e) => {
        setDailyHours(e.target.value);
        setRoadmapResult(null);
      }}
    >
      <option>30 minutes</option>
      <option>1 hour</option>
      <option>2 hours</option>
      <option>3 hours</option>
    </select>

    <label>Your Current Skill Level</label>

    <select
      value={skillLevel}
      onChange={(e) => {
        setSkillLevel(e.target.value);
        setRoadmapResult(null);
      }}
    >
      <option>Beginner</option>
      <option>Intermediate</option>
      <option>Advanced</option>
    </select>

    <label>Preferred Learning Style</label>

    <select
      value={learningPreference}
      onChange={(e) => {
        setLearningPreference(e.target.value);
        setRoadmapResult(null);
      }}
    >
      <option>Mixed</option>
      <option>Video tutorials</option>
      <option>Reading</option>
      <option>Hands-on projects</option>
    </select>

    <button
      className="generate-btn"
      onClick={handleGenerateRoadmap}
      disabled={roadmapLoading}
    >
      {roadmapLoading ? "Generating..." : "Generate My Roadmap"}
    </button>

    {/* ROADMAP RESULTS */}

    {roadmapResult && (() => {

      const modules = roadmapResult.modules || [];

      const totalTopics = modules.reduce(
        (total, module) => total + (module.topics?.length || 0),
        0
      );

      const completedCount = modules.reduce(
        (total, module) =>
          total +
          (module.topics || []).filter((topic) => {
            const key = `${roadmapResult.career}-${module.module_number}-${topic}`;
            return completedTopics[key];
          }).length,
        0
      );

      const progress = totalTopics > 0
        ? Math.round((completedCount / totalTopics) * 100)
        : 0;

      return (

        <div className="roadmap-dashboard">

          {/* CAREER OVERVIEW */}

          <div className="roadmap-hero">

            <span className="roadmap-eyebrow">
              YOUR LEARNING JOURNEY
            </span>

            <h2>{roadmapResult.career}</h2>

            <p>
              Your personalized career development roadmap
            </p>

            <div className="roadmap-stats">

              <div className="roadmap-stat">
                <h3>{roadmapResult.total_weeks}</h3>
                <span>Weeks</span>
              </div>

              <div className="roadmap-stat">
                <h3>{modules.length}</h3>
                <span>Modules</span>
              </div>

              <div className="roadmap-stat">
                <h3>{totalTopics}</h3>
                <span>Topics</span>
              </div>

              <div className="roadmap-stat">
                <h3>{roadmapResult.estimated_total_hours}</h3>
                <span>Learning Hours</span>
              </div>

            </div>

          </div>

          {/* LEARNING DETAILS */}

          <div className="roadmap-info-grid">

            <div className="roadmap-info-card">
              <span>📅 Duration</span>
              <h3>{roadmapResult.duration}</h3>
            </div>

            <div className="roadmap-info-card">
              <span>⏰ Daily Learning</span>
              <h3>{roadmapResult.daily_hours}</h3>
            </div>

            <div className="roadmap-info-card">
              <span>🎯 Skill Level</span>
              <h3>{roadmapResult.skill_level}</h3>
            </div>

            <div className="roadmap-info-card">
              <span>📚 Learning Style</span>
              <h3>{roadmapResult.learning_preference}</h3>
            </div>

          </div>

          {/* PROGRESS TRACKER */}

          <div className="roadmap-progress-card">

            <div className="roadmap-section-heading">
              <div>
                <span className="roadmap-eyebrow">
                  YOUR ACHIEVEMENT
                </span>
                <h3>Learning Progress</h3>
              </div>

              <strong>{progress}%</strong>
            </div>

            <div className="roadmap-progress-track">
              <div
                className="roadmap-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p>
              {completedCount} of {totalTopics} topics completed.
              Keep learning and move closer to your career goal!
            </p>

          </div>

          {/* WORKLOAD SUMMARY */}

          <div className="roadmap-workload-card">

            <h3>⏳ Learning Workload Summary</h3>

            <div className="roadmap-workload-grid">

              <div>
                <span>Available Hours</span>
                <strong>{roadmapResult.available_hours}</strong>
              </div>

              <div>
                <span>Estimated Hours</span>
                <strong>{roadmapResult.estimated_total_hours}</strong>
              </div>

              <div>
                <span>Required Daily Hours</span>
                <strong>{roadmapResult.required_daily_hours}</strong>
              </div>

            </div>

            {roadmapResult.workload_warning ? (
              <p className="workload-warning">
                ⚠️ Your selected duration may not provide enough
                learning time. Consider increasing your daily
                learning hours or extending the duration.
              </p>
            ) : (
              <p className="workload-success">
                ✓ Your selected duration provides sufficient
                learning time!
              </p>
            )}

          </div>

          {/* SKILLS OVERVIEW */}

<div className="roadmap-skills-card">

  <h3>✅ Skills You Already Know</h3>

  <div className="roadmap-skill-list">
    {roadmapResult.known_skills?.length > 0 ? (
      roadmapResult.known_skills.map((skill, index) => (
        <span className="roadmap-skill-tag" key={index}>
          {skill}
        </span>
      ))
    ) : (
      <p>No matching skills found yet.</p>
    )}
  </div>

  <h3>🎯 Skills You Will Learn</h3>

  <div className="roadmap-skill-list">
    {roadmapResult.roadmap_skills?.length > 0 ? (
      roadmapResult.roadmap_skills.map((skill, index) => (
        <span className="roadmap-missing-tag" key={index}>
          {skill}
        </span>
      ))
    ) : (
      <p>You already know all the required skills!</p>
    )}
  </div>

</div>
          {/* LEARNING JOURNEY */}

          <div className="roadmap-journey">

            <div className="roadmap-section-heading">
              <div>
                <span className="roadmap-eyebrow">
                  STEP-BY-STEP LEARNING
                </span>
                <h2>Your Learning Journey</h2>
              </div>
            </div>

            {modules.map((module) => {

              const moduleTopics = module.topics || [];

              const moduleCompleted = moduleTopics.filter((topic) => {
                const key = `${roadmapResult.career}-${module.module_number}-${topic}`;
                return completedTopics[key];
              }).length;

              return (

                <details
                  className="roadmap-module-card"
                  key={module.module_number}
                >

                  <summary className="roadmap-module-header">

                    <div className="roadmap-module-number">
                      {String(module.module_number).padStart(2, "0")}
                    </div>

                    <div className="roadmap-module-title">
                      <span>MODULE {module.module_number}</span>
                      <h3>{module.module_title}</h3>
                      <p>
                        Week {module.week} · {moduleTopics.length} Topics
                      </p>
                    </div>

                    <div className="roadmap-module-status">
                      {moduleCompleted}/{moduleTopics.length}
                      <span>Completed</span>
                    </div>

                    <span className="roadmap-expand-icon">⌄</span>

                  </summary>

                  <div className="roadmap-module-content">

                    {/* MODULE SKILLS */}

                    {module.skill && (
                      <div className="roadmap-module-skills">
                        <strong>Skills:</strong> {module.skill}
                      </div>
                    )}

                    {/* LEARNING OBJECTIVES */}

                    <div className="roadmap-content-section">

                      <h4>🎯 Learning Objectives</h4>

                      <ul>
                        {module.learning_objectives?.map(
                          (objective, index) => (
                            <li key={index}>{objective}</li>
                          )
                        )}
                      </ul>

                    </div>

                    {/* TOPIC CHECKLIST */}

                    <div className="roadmap-content-section">

                      <h4>📖 Topics to Complete</h4>

                      <div className="roadmap-topic-list">

                        {moduleTopics.map((topic, index) => {

                          const topicKey =
                            `${roadmapResult.career}-${module.module_number}-${topic}`;

                          return (

                            <label
                              className="roadmap-topic-item"
                              key={index}
                            >

                              <input
                                type="checkbox"
                                checked={!!completedTopics[topicKey]}
                                onChange={(e) => {
                                  setCompletedTopics((previous) => ({
                                    ...previous,
                                    [topicKey]: e.target.checked
                                  }));
                                }}
                              />

                              <span>{topic}</span>

                            </label>

                          );
                        })}

                      </div>

                    </div>

                    {/* DAILY LEARNING PLAN */}

                    <div className="roadmap-content-section">

                      <h4>📅 Daily Learning Plan</h4>

                      <div className="roadmap-daily-list">

                        {module.daily_tasks?.map((day, index) => (

                          <div
                            className="roadmap-daily-item"
                            key={index}
                          >

                            <span className="roadmap-day-number">
                              Day {day.day}
                            </span>

                            <p>{day.task}</p>

                          </div>

                        ))}

                      </div>

                    </div>

                    {/* WEEKLY SCHEDULE */}

                    {module.weekly_schedule?.length > 0 && (

                      <div className="roadmap-content-section">

                        <h4>🗓️ Weekly Schedule</h4>

                        <div className="roadmap-weekly-list">

                          {module.weekly_schedule.map((item, index) => (

                            <div
                              className="roadmap-weekly-item"
                              key={index}
                            >
                              <strong>
                                Week {item.week ?? module.week}
                              </strong>

                              <span>
                                {item.topic || item.task || item.day || "Learning activity"}
                              </span>

                            </div>

                          ))}

                        </div>

                      </div>

                    )}

                    {/* MODULE PROJECT */}

                    {module.project && (

                      <div className="roadmap-project-card">

                        <span>🚀 HANDS-ON PROJECT</span>

                        <h4>{module.project}</h4>

                        <p>
                          Apply the concepts you learned in this
                          module through practical implementation.
                        </p>

                      </div>

                    )}

                    {/* MODULE ASSESSMENT */}

                    {module.assessment && (

                      <div className="roadmap-assessment-card">

                        <span>📝 MODULE ASSESSMENT</span>

                        <p>{module.assessment}</p>

                      </div>

                    )}

                  </div>

                </details>

              );

            })}

          </div>

          {/* FINAL PROJECTS */}

          <div className="roadmap-final-projects">

            <span className="roadmap-eyebrow">
              APPLY YOUR KNOWLEDGE
            </span>

            <h2>🚀 Hands-on Projects</h2>

            <p>
              Build practical projects to demonstrate your
              understanding of the skills you have learned.
            </p>

            <div className="roadmap-project-grid">

              {modules.filter((module) => module.project).map(
                (module) => (

                  <div
                    className="roadmap-final-project-card"
                    key={module.module_number}
                  >

                    <span>
                      PROJECT {module.module_number}
                    </span>

                    <h3>{module.project}</h3>

                    <p>
                      Based on {module.module_title}
                    </p>

                  </div>

                )
              )}

            </div>

          </div>

          {/* FINAL COMPLETION */}

          <div className="roadmap-completion-card">

            <span>🏆</span>

            <h2>Your Career Journey Starts Here!</h2>

            <p>
              Complete your modules, practice your skills,
              build projects and prepare for your dream career.
            </p>

            <strong>
              {progress === 100
                ? "Congratulations! You completed all roadmap topics!"
                : `${completedCount} of ${totalTopics} topics completed`}
            </strong>

          </div>

        </div>

      );

    })()}

  </section>
)}


{/* LEARNING HUB */}

{activePage === "Learning Hub" && (
  <section className="career-form">

    <span className="tag">
      ✦ PERSONALIZED LEARNING RESOURCES
    </span>

    <h2>Learning Hub</h2>

    <p>
      Explore learning materials, tutorials and practical
      exercises to develop your career skills.
    </p>

    {/* LEARNING CATEGORIES */}

    <div className="roadmap-info-grid">

      <div className="roadmap-info-card">
        <span>🎥 Video Tutorials</span>
        <h3>Learn Visually</h3>
      </div>

      <div className="roadmap-info-card">
        <span>📚 Study Materials</span>
        <h3>Learn Concepts</h3>
      </div>

      <div className="roadmap-info-card">
        <span>💻 Practical Examples</span>
        <h3>Apply Skills</h3>
      </div>

      <div className="roadmap-info-card">
        <span>📝 Practice Exercises</span>
        <h3>Test Yourself</h3>
      </div>

    </div>

    {/* LEARNING HUB MODES */}

    <div className="roadmap-info-grid">

      <button
        className="generate-btn"
        onClick={() => setHubMode("roadmap")}
      >
        My Roadmap Resources
      </button>

      <button
        className="generate-btn"
        onClick={() => setHubMode("explore")}
      >
        Explore Other Careers
      </button>

    </div>

    {/* MY ROADMAP RESOURCES */}

    {hubMode === "roadmap" && (
      <div className="roadmap-content-section">

        <h3>My Roadmap Resources</h3>

        {roadmapResult ? (
          <>

            <p>
              Selected Career: {roadmapResult.career}
            </p>

            <label>Select a Module</label>

            <select
              value={hubTopic}
              onChange={(e) => {
              const selectedTopic = e.target.value;
              setHubTopic(selectedTopic);
              handleLoadHubResources(selectedTopic);
              }}
            >
              <option value="">Choose a topic</option>

              {roadmapResult.modules?.flatMap((module) =>
                (module.topics || []).map((topic) => (
                 <option key={topic} value={topic}>
                   {module.module_title} — {topic}
                  </option>
                 ))
               )}
            </select>
            {/* LEARNING RESOURCES DISPLAY */}

{hubLoading && (
  <p>Loading learning resources...</p>
)}

{!hubLoading && hubResources && (
  <div className="roadmap-content-section">

    {hubResources.success && hubResources.resources.length > 0 ? (

      hubResources.resources.map((resource, index) => (
        <div className="roadmap-info-card" key={index}>

          <h3>{resource.resource_title}</h3>

          <p><strong>Skill:</strong> {resource.skill_name}</p>
          <p><strong>Level:</strong> {resource.level}</p>
          <h4>📚 Study Material</h4>

          <p>{resource.content_notes}</p>

{resource.study_material_url && (
  <a
    href={resource.study_material_url}
    target="_blank"
    rel="noopener noreferrer"
  >
    📖 Open Study Material
  </a>
)}     
{/* IN-APP STUDY LESSON */}


<h4>🎥 Video Tutorials</h4>
{resource.video_search_url && (
  <a
    href={resource.video_search_url}
    target="_blank"
    rel="noopener noreferrer"
  >
    ▶ Watch Video Tutorials
  </a>
)}


          
          

          
          {resource.embed_url ? (
            <iframe
              src={resource.embed_url}
              title={resource.resource_title}
              width="100%"
              height="315"
              allowFullScreen
            />
          ) : (
            <p>
              Video embedding is not yet verified for this resource.
            </p>
          )}

        </div>
      ))

    ) : (
      <p>No learning resources found for this topic.</p>
    )}

  </div>
)}

          </>
        ) : (

          <p>
            Generate a Learning Roadmap first to access
            resources based on your career.
          </p>

        )}

      </div>
    )}

    {/* EXPLORE OTHER CAREERS */}

    {hubMode === "explore" && (
      <div className="roadmap-content-section">

        <h3>Explore Other Careers</h3>

        <label>Select a Career</label>

        <select
          value={hubCareer}
          onChange={(e) => {
            setHubCareer(e.target.value);
            setHubTopic("");
            setHubResources(null);
          }}
        >

          <option value="">Choose a career</option>

          {recommendations.map((item) => (
            <option key={item.career} value={item.career}>
              {item.career}
            </option>
          ))}

        </select>

      </div>
    )}

  </section>
)}

</main>

</div>
);
}

export default App;
