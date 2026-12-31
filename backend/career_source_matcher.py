
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

DATASET = BASE_DIR / "Top_207_IT_Job_Roles_Skills_Dataset.csv"
OUTPUT = BASE_DIR / "career_source_mapping.csv"


# Candidate URLs only. They must be verified before curriculum collection.
TRACK_SOURCES = {
    "AI and Machine Learning": "https://roadmap.sh/ai-engineer",
    "Data Science": "https://roadmap.sh/ai-data-scientist",
    "Data Engineering": "https://roadmap.sh/data-engineer",
    "Data Analytics": "https://roadmap.sh/data-analyst",
    "DevOps": "https://roadmap.sh/devops",
    "DevSecOps": "https://roadmap.sh/devsecops",
    "Cloud Computing": "https://roadmap.sh/aws",
    "Frontend Development": "https://roadmap.sh/frontend",
    "Backend Development": "https://roadmap.sh/backend",
    "Full Stack Development": "https://roadmap.sh/full-stack",
    "Mobile Development": "https://roadmap.sh/android",
    "Cybersecurity": "https://roadmap.sh/cyber-security",
    "Networking": "https://roadmap.sh/network-engineer",
    "QA and Testing": "https://roadmap.sh/qa",
    "UI and UX Design": "https://roadmap.sh/ux-design",
    "Product Management": "https://roadmap.sh/product-manager",
    "Game Development": "https://roadmap.sh/game-developer",
    "Blockchain": "https://roadmap.sh/blockchain",
    "WordPress Development": "https://roadmap.sh/wordpress",
    "SEO": "https://roadmap.sh/seo",
    "Software Architecture": "https://roadmap.sh/software-architect",
    "Database": "https://roadmap.sh/postgresql",
    "General Software Development": "https://roadmap.sh/computer-science",

    # New specialist tracks
    "Embedded Systems": "https://www.embeddedrelated.com/",
    "Business Analysis": "https://www.iiba.org/business-analysis-blogs/",
    "IT Management": "",
    "Robotics and Embedded Systems": "",
    "Technical Business": "",
    "CNC Programming": "",

    # No source assigned until the career is reviewed
    "Review Required": ""
}


# Specific rules must come before broader rules.
CAREER_RULES = [

    # AI and Machine Learning
    (
        ["artificial intelligence", "machine learning", "ai/ml",
         "ai engineer", "ml engineer"],
        "AI and Machine Learning"
    ),

    # Data Science
    (
        ["data scientist", "data analyst", "data analysts",
         "data analysis"],
        "Data Science"
    ),

    # Data Engineering
    (
        ["big data", "data engineer", "data architect",
         "data modeller", "data modeler"],
        "Data Engineering"
    ),

    # Data Analytics
    (
        ["business intelligence", "bi analyst",
         "analytics engineer"],
        "Data Analytics"
    ),

    # Cybersecurity and DevSecOps
    (
        ["devsecops", "application security", "cloud security",
         "information security", "security specialist",
         "enterprise security", "fortify", "falco",
         "sonarqube"],
        "DevSecOps"
    ),

    # Cloud
    (
        ["aws solutions architect", "cloud architect",
         "cloud administrator", "cloud automation",
         "cloud engineer", "cloud network",
         "cloud security", "senior cloud"],
        "Cloud Computing"
    ),

    # Embedded Systems
    (
        ["embedded software", "embedded systems",
         "embedded engineer"],
        "Embedded Systems"
    ),

    # Business Analysis
    (
        ["business systems analyst", "computer systems analyst",
         "business analyst"],
        "Business Analysis"
    ),

    # DevOps and infrastructure tools
    (
        ["devops", "sre", "site reliability",
         "ansible", "artifactory", "appdynamics",
         "bamboo", "bitbucket", "build engineer",
         "build and release", "chef", "consul",
         "datadog", "docker", "elk", "envoy",
         "fluentd", "gerrit", "git engineer",
         "github", "gitlab", "gradle", "grafana",
         "istio", "jenkins", "kubernetes", "maven",
         "nagios", "new relic", "nexus", "nomad",
         "notary", "octopus deploy", "openshift",
         "openstack", "packer", "powershell",
         "prometheus", "puppet", "splunk",
         "teamcity", "terraform", "twistkock",
         "udeploy", "vault", "xl deploy", "zabbix",
         "operations engineer", "production support",
         "confluence engineer", "jira administrator",
         "jira engineer", "tfs engineer"],
        "DevOps"
    ),

    # Networking
    (
        ["network engineer", "network administrator",
         "network and systems", "computer network",
         "computer hardware", "systems administrator",
         "systems engineer"],
        "Networking"
    ),

    # QA and Testing
    (
        ["qa engineer", "selenium", "pytest",
         "junit", "coverage.py", "jacoco"],
        "QA and Testing"
    ),

    # UI and UX Design
    (
        ["ux designer", "ui designer", "ui/ux",
         "interaction designer", "accessibility specialist"],
        "UI and UX Design"
    ),

    # Product Management
    (
        ["product manager", "agile project manager"],
        "Product Management"
    ),

    # Game Development
    (
        ["game developer", "computer graphics animator",
         "unity developer"],
        "Game Development"
    ),

    # Blockchain
    (
        ["blockchain"],
        "Blockchain"
    ),

    # WordPress and SEO
    (
        ["wordpress"],
        "WordPress Development"
    ),
    (
        ["search engine optimization", "seo"],
        "SEO"
    ),

    # Database
    (
        ["database administrator", "oracle sql",
         "sql developer"],
        "Database"
    ),

    # Software Architecture
    (
        ["software architect", "information architect",
         "principle engineer", "director of engineering"],
        "Software Architecture"
    ),

    # Mobile Development
    (
        ["android", "ios", "mobile application",
         "mobile app"],
        "Mobile Development"
    ),

    # Full Stack
    (
        ["full stack"],
        "Full Stack Development"
    ),

    # Frontend
    (
        ["front end", "frontend", "web developer",
         "web designer", "react developer",
         "javascript developer", "ui developer",
         "php developer"],
        "Frontend Development"
    ),

    # Backend
    (
        ["backend", "back end", ".net developer",
         "c# developer", "java developer",
         "python developer", "ruby on rails",
         "oracle developer", "mulesoft",
         "micro services", "api lead designer",
         "salesforce developer", "sharepoint developer"],
        "Backend Development"
    ),

        # Specialist careers
    (
        ["cnc programmer"],
        "CNC Programming"
    ),

    (
        ["robotics engineer", "embedded software",
         "embedded systems", "embedded engineer"],
        "Robotics and Embedded Systems"
    ),

    (
        ["it manager"],
        "IT Management"
    ),

    (
        ["technical account manager",
         "tech sales engineer"],
        "Technical Business"
    ),

    # General Software Development
    (
        ["developer", "programmer", "coder",
         "software engineer", "software developer",
         "groovy engineer", "frameworks specialist"],
        "General Software Development"
    )
]


# Careers requiring manual review before track assignment.
REVIEW_CAREERS = {
    "cnc programmer":
        "Specialist manufacturing programming career.",

    "computer research scientist":
        "Research specialization needs confirmation.",

    "robotics engineer":
        "Could belong to robotics, embedded systems, or AI.",

    "it manager":
        "Management specialization needs confirmation.",

    "technical account manager":
        "Customer-facing technical role; needs specialist source.",

    "tech sales engineer":
        "Sales engineering specialization needs confirmation.",

    "technical lead":
        "Leadership role; seniority and technical domain are unclear."
}


def identify_track(job_title):
    title = str(job_title).lower().strip()

    # Assign specialist careers and flag them for review
    if title in SPECIAL_CAREER_ASSIGNMENTS:
        return SPECIAL_CAREER_ASSIGNMENTS[title]

    # Match known career rules
    for keywords, track in CAREER_RULES:
        if any(keyword in title for keyword in keywords):
            return track, ""

    return (
        "Review Required",
        "No reliable track rule matched this career."
    )

def main():

    if not DATASET.exists():
        print("Dataset not found:", DATASET)
        return

    df = pd.read_csv(DATASET)

    if "Job Title" not in df.columns:
        print("Job Title column not found.")
        return

    careers = (
        df["Job Title"]
        .dropna()
        .drop_duplicates()
        .sort_values()
    )

    results = []

    for career in careers:

        track, review_reason = identify_track(career)

        results.append({
            "Career": career,
            "Matched Track": track,
            "Candidate Source": TRACK_SOURCES.get(track, ""),
            "Status": (
                "Review Required"
                if track == "Review Required" or review_reason
                else (
                    "Source Needed"
                    if not TRACK_SOURCES.get(track, "")
                    else "Candidate - needs verification"
    )
),
            "Review Reason": review_reason
        })

    result_df = pd.DataFrame(results)

    result_df.to_csv(OUTPUT, index=False)

    print("\nCAREER SOURCE MATCHING COMPLETE")
    print("--------------------------------")
    print("Total unique careers:", len(result_df))
    print("Total tracks used:", result_df["Matched Track"].nunique())

    print("\nTRACK DISTRIBUTION:")
    print(result_df["Matched Track"].value_counts().to_string())

    print("\nCAREERS REQUIRING REVIEW:")
    review_df = result_df[
        result_df["Matched Track"] == "Review Required"
    ]

    if review_df.empty:
        print("None")
    else:
        print(
            review_df[
                ["Career", "Review Reason"]
            ].to_string(index=False)
        )

    print("\nSAVED:", OUTPUT)


if __name__ == "__main__":
    main()

