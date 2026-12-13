
# backend/app/services/learning_recommender.py

LEARNING_RESOURCES = {
    "python": {
        "difficulty": "Beginner",
        "topics": [
            "Python syntax and variables",
            "Conditional statements and loops",
            "Functions and data structures",
            "Object-oriented programming",
            "File handling and practical projects"
        ],
        "resource_title": "Official Python Tutorial",
        "resource_url": "https://docs.python.org/3/tutorial/"
    },

    "java": {
        "difficulty": "Beginner",
        "topics": [
            "Java fundamentals and syntax",
            "Classes and objects",
            "Inheritance and polymorphism",
            "Collections and exception handling",
            "Build a Java application"
        ],
        "resource_title": "Oracle Java Tutorials",
        "resource_url": "https://docs.oracle.com/javase/tutorial/"
    },

    "javascript": {
        "difficulty": "Beginner",
        "topics": [
            "JavaScript fundamentals",
            "Variables, functions and arrays",
            "DOM manipulation",
            "Promises and asynchronous JavaScript",
            "Build interactive web applications"
        ],
        "resource_title": "JavaScript Guide - MDN",
        "resource_url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"
    },

    "go": {
        "difficulty": "Beginner",
        "topics": [
            "Go syntax and variables",
            "Functions, arrays and maps",
            "Structs and interfaces",
            "Goroutines and concurrency",
            "Build a REST API using Go"
        ],
        "resource_title": "Go Official Learning Resources",
        "resource_url": "https://go.dev/learn/"
    },

    "node.js": {
        "difficulty": "Beginner",
        "topics": [
            "Node.js fundamentals",
            "Modules and npm",
            "Asynchronous programming",
            "Express.js and REST APIs",
            "Build a backend application"
        ],
        "resource_title": "Node.js Official Learn",
        "resource_url": "https://nodejs.org/en/learn"
    },

    "php": {
        "difficulty": "Beginner",
        "topics": [
            "PHP syntax and variables",
            "Functions and arrays",
            "Forms and sessions",
            "PHP database connectivity",
            "Build a dynamic web application"
        ],
        "resource_title": "PHP Official Documentation",
        "resource_url": "https://www.php.net/manual/en/"
    },

    "ruby": {
        "difficulty": "Beginner",
        "topics": [
            "Ruby syntax and fundamentals",
            "Variables, arrays and hashes",
            "Methods and classes",
            "Object-oriented programming",
            "Build a Ruby application"
        ],
        "resource_title": "Ruby Official Documentation",
        "resource_url": "https://www.ruby-lang.org/en/documentation/"
    },

    "c": {
        "difficulty": "Beginner",
        "topics": [
            "C programming fundamentals",
            "Pointers and arrays",
            "Functions and structures",
            "Memory management",
            "Build a C programming project"
        ],
        "resource_title": "Learn C - Programiz",
        "resource_url": "https://www.programiz.com/c-programming"
    },

    "c++": {
        "difficulty": "Intermediate",
        "topics": [
            "C++ fundamentals",
            "Classes and objects",
            "Inheritance and polymorphism",
            "STL and algorithms",
            "Build a C++ project"
        ],
        "resource_title": "Learn C++",
        "resource_url": "https://www.learncpp.com/"
    },

    "sql": {
        "difficulty": "Beginner",
        "topics": [
            "SQL fundamentals",
            "SELECT, INSERT, UPDATE and DELETE",
            "Joins and subqueries",
            "Aggregate functions",
            "Database design and practice"
        ],
        "resource_title": "SQL Tutorial - W3Schools",
        "resource_url": "https://www.w3schools.com/sql/"
    },

    "mysql": {
        "difficulty": "Beginner",
        "topics": [
            "MySQL database fundamentals",
            "Tables and relationships",
            "SQL queries and joins",
            "Indexes and constraints",
            "Build a database project"
        ],
        "resource_title": "MySQL Official Documentation",
        "resource_url": "https://dev.mysql.com/doc/"
    },

    "react": {
        "difficulty": "Intermediate",
        "topics": [
            "React fundamentals",
            "Components and props",
            "State and hooks",
            "React Router",
            "Build a React application"
        ],
        "resource_title": "React Official Learn",
        "resource_url": "https://react.dev/learn"
    },

    "flask": {
        "difficulty": "Intermediate",
        "topics": [
            "Flask fundamentals",
            "Routes and templates",
            "Request handling",
            "REST API development",
            "Build a Flask application"
        ],
        "resource_title": "Flask Official Documentation",
        "resource_url": "https://flask.palletsprojects.com/en/stable/tutorial/"
    },

    "machine learning": {
        "difficulty": "Intermediate",
        "topics": [
            "Machine learning fundamentals",
            "Supervised and unsupervised learning",
            "Regression and classification",
            "Model evaluation",
            "Build a machine learning project"
        ],
        "resource_title": "Google Machine Learning Crash Course",
        "resource_url": "https://developers.google.com/machine-learning/crash-course"
    },

    "artificial intelligence": {
        "difficulty": "Intermediate",
        "topics": [
            "Introduction to artificial intelligence",
            "Search and problem-solving techniques",
            "Knowledge representation",
            "Machine learning fundamentals",
            "Build a simple AI project"
        ],
        "resource_title": "Elements of AI",
        "resource_url": "https://www.elementsofai.com/"
    },

    "docker": {
        "difficulty": "Intermediate",
        "topics": [
            "Containerization fundamentals",
            "Docker images and containers",
            "Dockerfiles",
            "Docker Compose",
            "Containerize an application"
        ],
        "resource_title": "Docker Get Started",
        "resource_url": "https://docs.docker.com/get-started/"
    },

    "kubernetes": {
        "difficulty": "Advanced",
        "topics": [
            "Kubernetes architecture",
            "Pods and deployments",
            "Services and networking",
            "ConfigMaps and secrets",
            "Deploy an application"
        ],
        "resource_title": "Kubernetes Tutorials",
        "resource_url": "https://kubernetes.io/docs/tutorials/"
    },

    "aws": {
        "difficulty": "Intermediate",
        "topics": [
            "Cloud computing fundamentals",
            "AWS core services",
            "EC2 and S3",
            "IAM and security",
            "Deploy a cloud application"
        ],
        "resource_title": "AWS Skill Builder",
        "resource_url": "https://skillbuilder.aws/"
    },

    "linux": {
        "difficulty": "Beginner",
        "topics": [
            "Linux fundamentals",
            "File and directory commands",
            "Users and permissions",
            "Shell scripting",
            "Linux administration"
        ],
        "resource_title": "Linux Journey",
        "resource_url": "https://linuxjourney.com/"
    },

    "cybersecurity": {
        "difficulty": "Intermediate",
        "topics": [
            "Cybersecurity fundamentals",
            "Network security",
            "Threat detection",
            "Incident response",
            "Security monitoring"
        ],
        "resource_title": "Cisco Networking Academy",
        "resource_url": "https://www.netacad.com/"
    },

    "cyber security": {
        "difficulty": "Intermediate",
        "topics": [
            "Cybersecurity fundamentals",
            "Network security",
            "Threat detection",
            "Incident response",
            "Security monitoring"
        ],
        "resource_title": "Cisco Networking Academy",
        "resource_url": "https://www.netacad.com/"
    },

    "siem": {
        "difficulty": "Intermediate",
        "topics": [
            "SIEM fundamentals",
            "Security log collection",
            "Event correlation",
            "Threat monitoring",
            "Security incident investigation"
        ],
        "resource_title": "Microsoft Sentinel Learning",
        "resource_url": "https://learn.microsoft.com/en-us/azure/sentinel/"
    },

    "splunk": {
        "difficulty": "Intermediate",
        "topics": [
            "Splunk fundamentals",
            "Searching machine data",
            "Search Processing Language",
            "Creating dashboards",
            "Security monitoring with Splunk"
        ],
        "resource_title": "Splunk Education",
        "resource_url": "https://www.splunk.com/en_us/training.html"
    },

    "penetration testing": {
        "difficulty": "Intermediate",
        "topics": [
            "Penetration testing fundamentals",
            "Reconnaissance and scanning",
            "Web application security",
            "Vulnerability assessment",
            "Practice in authorized labs"
        ],
        "resource_title": "PortSwigger Web Security Academy",
        "resource_url": "https://portswigger.net/web-security"
    },

    "network security": {
        "difficulty": "Intermediate",
        "topics": [
            "Networking fundamentals",
            "Firewalls and access control",
            "Network monitoring",
            "Intrusion detection",
            "Network security practice"
        ],
        "resource_title": "Cisco Networking Academy",
        "resource_url": "https://www.netacad.com/"
    },

    "incident response": {
        "difficulty": "Intermediate",
        "topics": [
            "Incident response fundamentals",
            "Incident identification",
            "Containment and eradication",
            "Recovery procedures",
            "Incident documentation"
        ],
        "resource_title": "NIST Computer Security Resource Center",
        "resource_url": "https://csrc.nist.gov/"
    },

    "selenium": {
        "difficulty": "Intermediate",
        "topics": [
            "Selenium fundamentals",
            "WebDriver",
            "Locators and waits",
            "Test automation",
            "Build an automation framework"
        ],
        "resource_title": "Selenium Documentation",
        "resource_url": "https://www.selenium.dev/documentation/"
    },

    "data structures": {
        "difficulty": "Intermediate",
        "topics": [
            "Arrays and linked lists",
            "Stacks and queues",
            "Trees and graphs",
            "Searching and sorting",
            "Solve coding problems"
        ],
        "resource_title": "GeeksforGeeks Data Structures",
        "resource_url": "https://www.geeksforgeeks.org/data-structures/"
    },

    "algorithms": {
        "difficulty": "Intermediate",
        "topics": [
            "Algorithm analysis",
            "Searching and sorting",
            "Recursion",
            "Dynamic programming",
            "Problem-solving practice"
        ],
        "resource_title": "VisuAlgo",
        "resource_url": "https://visualgo.net/en"
    }
}


def generate_learning_recommendations(missing_skills):
    """
    Generate learning resources for each missing skill.

    Returns recommendation dictionaries containing:
    skill, difficulty, difficulty_level, topics,
    resource, resource_title and resource_url.
    """

    recommendations = []

    if not missing_skills:
        return recommendations

    for skill in missing_skills:

        if not isinstance(skill, str):
            continue

        skill_name = skill.strip()

        if not skill_name:
            continue

        key = skill_name.casefold()

        resource = LEARNING_RESOURCES.get(key)

        if resource is None:
            resource = {
                "difficulty": "Beginner",
                "topics": [
                    f"Introduction to {skill_name}",
                    f"{skill_name} fundamentals",
                    f"Practice exercises in {skill_name}",
                    f"Build a practical {skill_name} project"
                ],
                "resource_title": f"{skill_name} Learning Resources",
                "resource_url": (
                    "https://www.google.com/search?q="
                    + skill_name.replace(" ", "+")
                    + "+official+documentation+tutorial"
                )
            }

        recommendations.append({
            "skill": skill_name,
            "difficulty": resource["difficulty"],
            "difficulty_level": resource["difficulty"],
            "topics": resource["topics"],
            "resource": resource["resource_title"],
            "resource_title": resource["resource_title"],
            "resource_url": resource["resource_url"]
        })

    return recommendations
