

import urllib.request
import re
import csv
from pathlib import Path
from urllib.parse import urlparse


def validate_source_url(url):
    if not url:
        return False

    parsed = urlparse(url)

    return parsed.scheme == "https" and bool(parsed.netloc)


# -----------------------------------------
# 1. VERIFIED CURRICULUM SOURCES
# -----------------------------------------

CURRICULUM_SOURCES = {
    "data_engineering": {
        "career": "Data Engineer",
        "url": "https://raw.githubusercontent.com/DataTalksClub/data-engineering-zoomcamp/main/README.md",
        "format": "markdown"
    },

    "aws_cloud": {
        "career": "AWS Solutions Architect",
        "url": "https://aws.amazon.com/blogs/training-and-certification/new-aws-cloud-practitioner-essentials/",
        "format": "aws_course_outline"
    }
}


VERIFIED_TRACK_SOURCES = {
    "Data Engineering": {
        "url": "https://raw.githubusercontent.com/DataTalksClub/data-engineering-zoomcamp/main/README.md",
        "format": "markdown",
        "verified": True
    },

    "Cloud Computing": {
        "url": "https://aws.amazon.com/blogs/training-and-certification/new-aws-cloud-practitioner-essentials/",
        "format": "aws_course_outline",
        "verified": True
    }
}

# -----------------------------------------
# 2. LOAD CAREER SOURCE MAPPING
# -----------------------------------------

def load_career_mapping():

    csv_path = Path(__file__).parent / "career_source_mapping.csv"

    with open(csv_path, "r", encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)
        return list(reader)


# -----------------------------------------
# 3. GET CAREER SOURCE
# -----------------------------------------

def get_career_source(career):

    mappings = load_career_mapping()

    for row in mappings:

        if row["Career"].strip().lower() == career.strip().lower():

            return {
                "career": row["Career"],
                "track": row["Matched Track"],
                "source": row["Candidate Source"],
                "status": row["Status"],
                "review_reason": row["Review Reason"]
            }

    return None


# -----------------------------------------
# 4. GET VERIFIED SOURCE FOR CAREER
# -----------------------------------------

def get_verified_source_for_career(career):

    career_info = get_career_source(career)

    if career_info is None:
        return None

    track = career_info["track"]

    verified_source = VERIFIED_TRACK_SOURCES.get(track)

    if verified_source is None:
        return None

    return {
        "career": career_info["career"],
        "track": track,
        "source_url": verified_source["url"],
        "verified": verified_source["verified"]
    }


# -----------------------------------------
# 5. FETCH SOURCE CONTENT
# -----------------------------------------

def fetch_source_content(url):

    try:

        request = urllib.request.Request(
            url,
            headers={"User-Agent": "AI-Career-Compass/1.0"}
        )

        with urllib.request.urlopen(request, timeout=20) as response:
            return response.read().decode("utf-8")

    except Exception as error:

        print("Download failed:", error)
        return None


# -----------------------------------------
# 6. CLEAN MARKDOWN
# -----------------------------------------

def clean_markdown(text):

    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)

    return text.strip()


# -----------------------------------------
# 7. EXTRACT CURRICULUM MODULES
# -----------------------------------------

def extract_modules(content):

    modules = []
    current_module = None

    for line in content.splitlines():

        line = line.strip()

        # Detect module headings
        match = re.match(
            r"^#{1,6}\s+\[?(Module\s+\d+:\s+.*?)(?:\]\([^)]*\))?$",
            line
        )

        if match:

            title = clean_markdown(match.group(1))

            current_module = {
                "module_title": title,
                "topics": []
            }

            modules.append(current_module)
            continue

        # Stop collecting when another heading begins
        if line.startswith("#"):
            current_module = None
            continue

        # Extract lessons under each module
        if current_module:

            lesson = re.match(r"^[-*]\s+(.+)$", line)

            if lesson:

                topic = clean_markdown(lesson.group(1))

                if topic and topic not in current_module["topics"]:
                    current_module["topics"].append(topic)

    # Remove modules without lessons
    return [
        module for module in modules
        if module["topics"]
    ]


# -----------------------------------------
# 8. COLLECT CURRICULUM
# -----------------------------------------
def extract_aws_modules():

    module_titles = [
        "Introduction to the Cloud",
        "Compute in the Cloud",
        "Exploring Compute Services",
        "Going Global",
        "Networking",
        "Storage",
        "Databases",
        "AI/ML and Data Analytics",
        "Security",
        "Monitoring, Compliance, and Governance in the AWS Cloud",
        "Pricing and Support",
        "Migrating to the AWS Cloud",
        "Well-Architected Solutions"
    ]

    return [
        {
            "module_title": f"Module {index}: {title}",
            "topics": [title]
        }
        for index, title in enumerate(module_titles, start=1)
    ]
def collect_curriculum(source_key):

    source = CURRICULUM_SOURCES.get(source_key)

    if source is None:
        return {
            "success": False,
            "message": "Curriculum source not found."
        }

    if not validate_source_url(source["url"]):
        return {
            "success": False,
            "message": "Invalid curriculum source URL."
        }

    if source.get("format") == "aws_course_outline":

        modules = extract_aws_modules()

    else:

        content = fetch_source_content(source["url"])

        if content is None:
            return {
                "success": False,
                "message": "Unable to download curriculum."
            }

        modules = extract_modules(content)

    if not modules:
        return {
            "success": False,
            "message": "No curriculum modules found."
        }

    total_topics = sum(
        len(module["topics"]) for module in modules
    )

    return {
        "success": True,
        "career": source["career"],
        "source_url": source["url"],
        "total_modules": len(modules),
        "total_topics": total_topics,
        "modules": modules
    }

# -----------------------------------------
# 9. TEST THE COMPLETE SYSTEM
# -----------------------------------------

if __name__ == "__main__":

    print("\n===================================")
    print("AI CAREER COMPASS - CURRICULUM")
    print("===================================")

    # Test curriculum collection
    result = collect_curriculum("data_engineering")

    if result["success"]:

        print("\nCareer:", result["career"])
        print("Total Modules:", result["total_modules"])
        print("Total Lessons:", result["total_topics"])

        for module in result["modules"]:

            print("\n" + module["module_title"])

            for index, topic in enumerate(module["topics"], start=1):
                print(f"  {index}. {topic}")

    else:
        print(result["message"])

    # Test career mapping
    print("\n\n===================================")
    print("CAREER SOURCE MAPPING TEST")
    print("===================================")

    test_careers = [
        "Data Engineer",
        "AWS Solutions Architect",
        ".NET Developer"
    ]

    for career in test_careers:

        print("\nCareer:", career)

        mapping = get_career_source(career)
        verified = get_verified_source_for_career(career)

        print("Mapping:", mapping)
        print("Verified Source:", verified)
