
import random


# =====================================================
# HR AND BEHAVIORAL QUESTION BANK
# =====================================================

HR_QUESTIONS = [
    {
        "question": "Tell me about yourself.",
        "difficulty": "Easy",
        "expected_answer": (
            "Introduce your educational background, technical skills, "
            "projects, achievements and career goals."
        ),
        "keywords": [
            "education", "skills", "projects",
            "experience", "career", "goals"
        ],
        "options": []
    },
    {
        "question": "What are your strengths and weaknesses?",
        "difficulty": "Easy",
        "expected_answer": (
            "Explain your strengths with examples and mention a genuine "
            "weakness along with the steps you are taking to improve it."
        ),
        "keywords": [
            "strengths", "weakness", "improve",
            "learning", "communication", "teamwork"
        ],
        "options": []
    },
    {
        "question": "Describe a challenging project you worked on.",
        "difficulty": "Medium",
        "expected_answer": (
            "Explain the project, the challenge, your responsibilities, "
            "the actions you took and the final outcome."
        ),
        "keywords": [
            "project", "challenge", "problem",
            "solution", "team", "result"
        ],
        "options": []
    },
    {
        "question": "How do you handle pressure and tight deadlines?",
        "difficulty": "Medium",
        "expected_answer": (
            "Explain how you prioritize tasks, divide work into smaller "
            "steps, manage time and communicate with your team."
        ),
        "keywords": [
            "prioritize", "planning", "time management",
            "deadline", "communication", "teamwork"
        ],
        "options": []
    },
    {
        "question": "Why should we hire you?",
        "difficulty": "Medium",
        "expected_answer": (
            "Connect your technical skills, project experience, "
            "problem-solving ability and willingness to learn "
            "with the requirements of the role."
        ),
        "keywords": [
            "skills", "knowledge", "projects",
            "problem solving", "adaptability", "learning"
        ],
        "options": []
    }
]


# =====================================================
# TECHNICAL QUESTIONS BY JOB ROLE
# =====================================================

TECHNICAL_QUESTIONS = {

    "Software Developer": [
        {
            "question": "What is Object-Oriented Programming?",
            "difficulty": "Easy",
            "expected_answer": (
                "Object-Oriented Programming is a programming approach "
                "based on objects and classes. Its main principles are "
                "encapsulation, inheritance, polymorphism and abstraction."
            ),
            "keywords": [
                "class", "object", "encapsulation",
                "inheritance", "polymorphism", "abstraction"
            ],
            "options": [
                "Programming using objects",
                "Programming using only functions",
                "Programming without data",
                "Programming using databases only"
            ]
        },
        {
            "question": "Explain the difference between an array and a linked list.",
            "difficulty": "Medium",
            "expected_answer": (
                "Arrays store elements in contiguous memory locations "
                "and generally support fast indexed access. Linked lists "
                "store nodes connected through pointers and allow "
                "flexible insertion and deletion."
            ),
            "keywords": [
                "array", "linked list", "memory",
                "index", "pointer", "insertion", "deletion"
            ],
            "options": []
        },
        {
            "question": "What is the time complexity of binary search?",
            "difficulty": "Easy",
            "expected_answer": (
                "Binary search has O(log n) time complexity. "
                "It repeatedly divides a sorted search space into halves."
            ),
            "keywords": [
                "binary search", "log n", "sorted",
                "divide", "half"
            ],
            "options": []
        },
        {
            "question": "What is the difference between a process and a thread?",
            "difficulty": "Medium",
            "expected_answer": (
                "A process is an executing program with its own memory "
                "space. Threads are smaller execution units within a "
                "process that share process resources."
            ),
            "keywords": [
                "process", "thread", "memory",
                "execution", "resources", "multithreading"
            ],
            "options": []
        },
        {
            "question": "What is exception handling?",
            "difficulty": "Medium",
            "expected_answer": (
                "Exception handling manages runtime errors using "
                "constructs such as try, catch and finally, "
                "allowing programs to handle unexpected situations."
            ),
            "keywords": [
                "exception", "error", "try",
                "catch", "finally", "runtime"
            ],
            "options": []
        }
    ],

    "Web Developer": [
        {
            "question": "What is the difference between HTML, CSS and JavaScript?",
            "difficulty": "Easy",
            "expected_answer": (
                "HTML defines webpage structure, CSS controls presentation "
                "and styling, and JavaScript adds interactivity and behavior."
            ),
            "keywords": [
                "html", "structure", "css",
                "styling", "javascript", "interactivity"
            ],
            "options": []
        },
        {
            "question": "What is the DOM?",
            "difficulty": "Easy",
            "expected_answer": (
                "The Document Object Model represents an HTML document "
                "as a tree of objects that JavaScript can access and modify."
            ),
            "keywords": [
                "dom", "document", "object",
                "tree", "html", "javascript"
            ],
            "options": []
        },
        {
            "question": "What is the difference between GET and POST requests?",
            "difficulty": "Medium",
            "expected_answer": (
                "GET requests retrieve resources, while POST requests "
                "submit data to the server, often to create or process "
                "a resource."
            ),
            "keywords": [
                "get", "post", "http",
                "request", "server", "data"
            ],
            "options": []
        },
        {
            "question": "What is responsive web design?",
            "difficulty": "Medium",
            "expected_answer": (
                "Responsive design adapts webpage layout to different "
                "screen sizes using flexible layouts, media queries "
                "and responsive images."
            ),
            "keywords": [
                "responsive", "media queries", "screen",
                "mobile", "flexible", "layout"
            ],
            "options": []
        },
        {
            "question": "What is the purpose of REST APIs?",
            "difficulty": "Medium",
            "expected_answer": (
                "REST APIs allow applications to communicate through "
                "HTTP methods and resource-based endpoints, commonly "
                "using JSON data."
            ),
            "keywords": [
                "rest", "api", "http",
                "json", "endpoint", "client", "server"
            ],
            "options": []
        }
    ],

    "Java Developer": [
        {
            "question": "What are the main features of Java?",
            "difficulty": "Easy",
            "expected_answer": (
                "Java is object-oriented, platform-independent, "
                "robust and supports multithreading. Java bytecode "
                "runs on the Java Virtual Machine."
            ),
            "keywords": [
                "object oriented", "platform independent",
                "jvm", "bytecode", "multithreading"
            ],
            "options": []
        },
        {
            "question": "Explain the difference between JDK, JRE and JVM.",
            "difficulty": "Medium",
            "expected_answer": (
                "JDK provides development tools, JRE provides the "
                "runtime environment and JVM executes Java bytecode."
            ),
            "keywords": [
                "jdk", "jre", "jvm",
                "development", "runtime", "bytecode"
            ],
            "options": []
        },
        {
            "question": "What is inheritance in Java?",
            "difficulty": "Easy",
            "expected_answer": (
                "Inheritance allows a class to acquire fields and "
                "methods from another class using the extends keyword."
            ),
            "keywords": [
                "inheritance", "class", "extends",
                "parent", "child", "reuse"
            ],
            "options": []
        },
        {
            "question": "What is the difference between an interface and an abstract class?",
            "difficulty": "Hard",
            "expected_answer": (
                "An interface defines a contract that classes implement. "
                "An abstract class can contain instance state, constructors, "
                "abstract methods and concrete methods."
            ),
            "keywords": [
                "interface", "abstract class", "implements",
                "extends", "methods", "constructor"
            ],
            "options": []
        },
        {
            "question": "What is exception handling in Java?",
            "difficulty": "Medium",
            "expected_answer": (
                "Java uses try, catch, finally, throw and throws "
                "to manage exceptional conditions."
            ),
            "keywords": [
                "exception", "try", "catch",
                "finally", "throw", "throws"
            ],
            "options": []
        }
    ],

    "Python Developer": [
        {
            "question": "What are the key features of Python?",
            "difficulty": "Easy",
            "expected_answer": (
                "Python is a high-level, interpreted, dynamically typed "
                "language with readable syntax and extensive libraries."
            ),
            "keywords": [
                "high level", "interpreted", "dynamic",
                "libraries", "readable", "syntax"
            ],
            "options": []
        },
        {
            "question": "What is the difference between a list and a tuple?",
            "difficulty": "Easy",
            "expected_answer": (
                "Lists are mutable, whereas tuples are immutable. "
                "Both can store multiple elements."
            ),
            "keywords": [
                "list", "tuple", "mutable",
                "immutable", "elements"
            ],
            "options": []
        },
        {
            "question": "What are decorators in Python?",
            "difficulty": "Medium",
            "expected_answer": (
                "Decorators are callable objects that modify or extend "
                "the behavior of functions or classes without changing "
                "their original source code."
            ),
            "keywords": [
                "decorator", "function", "wrapper",
                "behavior", "callable"
            ],
            "options": []
        },
        {
            "question": "What is the purpose of virtual environments in Python?",
            "difficulty": "Medium",
            "expected_answer": (
                "Virtual environments isolate project dependencies "
                "so different Python projects can use different "
                "package versions."
            ),
            "keywords": [
                "virtual environment", "dependencies",
                "isolation", "packages", "versions"
            ],
            "options": []
        },
        {
            "question": "What is the difference between == and is in Python?",
            "difficulty": "Medium",
            "expected_answer": (
                "The == operator checks value equality, while the "
                "is operator checks whether two references point "
                "to the same object."
            ),
            "keywords": [
                "equality", "identity", "object",
                "reference", "comparison"
            ],
            "options": []
        }
    ],

    "Data Analyst": [
        {
            "question": "What is data cleaning?",
            "difficulty": "Easy",
            "expected_answer": (
                "Data cleaning identifies and handles missing values, "
                "duplicates, inconsistent formats and incorrect records."
            ),
            "keywords": [
                "missing values", "duplicates", "inconsistent",
                "cleaning", "data quality"
            ],
            "options": []
        },
        {
            "question": "What is the difference between SQL WHERE and HAVING?",
            "difficulty": "Medium",
            "expected_answer": (
                "WHERE filters rows before grouping, while HAVING "
                "filters groups after aggregation."
            ),
            "keywords": [
                "where", "having", "filter",
                "group by", "aggregation", "rows"
            ],
            "options": []
        },
        {
            "question": "What is the difference between mean, median and mode?",
            "difficulty": "Easy",
            "expected_answer": (
                "Mean is the arithmetic average, median is the middle "
                "value in sorted data and mode is the most frequent value."
            ),
            "keywords": [
                "mean", "median", "mode",
                "average", "middle", "frequency"
            ],
            "options": []
        },
        {
            "question": "What is data visualization?",
            "difficulty": "Easy",
            "expected_answer": (
                "Data visualization represents data graphically using "
                "charts, graphs and dashboards to communicate patterns."
            ),
            "keywords": [
                "visualization", "charts", "graphs",
                "dashboard", "patterns", "insights"
            ],
            "options": []
        },
        {
            "question": "What is the purpose of a SQL JOIN?",
            "difficulty": "Medium",
            "expected_answer": (
                "A JOIN combines rows from multiple tables using "
                "related columns. Common types include INNER, LEFT, "
                "RIGHT and FULL OUTER JOIN."
            ),
            "keywords": [
                "join", "tables", "inner join",
                "left join", "right join", "relationships"
            ],
            "options": []
        }
    ],

    "AI / ML Engineer": [
        {
            "question": "What is the difference between AI, ML and Deep Learning?",
            "difficulty": "Easy",
            "expected_answer": (
                "AI is the broader field of intelligent systems. "
                "Machine Learning is a subset of AI that learns from data. "
                "Deep Learning is a subset of ML using multilayer neural networks."
            ),
            "keywords": [
                "artificial intelligence", "machine learning",
                "deep learning", "neural networks", "data"
            ],
            "options": []
        },
        {
            "question": "What is supervised learning?",
            "difficulty": "Easy",
            "expected_answer": (
                "Supervised learning trains a model using labeled "
                "examples to predict outputs for new inputs."
            ),
            "keywords": [
                "supervised", "labeled data", "training",
                "prediction", "classification", "regression"
            ],
            "options": []
        },
        {
            "question": "What is overfitting in machine learning?",
            "difficulty": "Medium",
            "expected_answer": (
                "Overfitting occurs when a model learns training data "
                "too closely and performs poorly on unseen data."
            ),
            "keywords": [
                "overfitting", "training data", "unseen data",
                "generalization", "regularization"
            ],
            "options": []
        },
        {
            "question": "Explain the difference between classification and regression.",
            "difficulty": "Medium",
            "expected_answer": (
                "Classification predicts categorical labels, while "
                "regression predicts continuous numerical values."
            ),
            "keywords": [
                "classification", "regression",
                "categorical", "continuous", "prediction"
            ],
            "options": []
        },
        {
            "question": "What is a confusion matrix?",
            "difficulty": "Hard",
            "expected_answer": (
                "A confusion matrix compares actual and predicted "
                "classification results using true positives, "
                "true negatives, false positives and false negatives."
            ),
            "keywords": [
                "confusion matrix", "true positive",
                "true negative", "false positive",
                "false negative", "classification"
            ],
            "options": []
        }
    ],

    "Full Stack Developer": [
        {
            "question": "What is the difference between frontend and backend development?",
            "difficulty": "Easy",
            "expected_answer": (
                "Frontend handles the user interface and client-side "
                "interactions. Backend manages server-side logic, "
                "authentication, APIs and database operations."
            ),
            "keywords": [
                "frontend", "backend", "user interface",
                "server", "database", "api"
            ],
            "options": []
        },
        {
            "question": "How does a frontend application communicate with a backend?",
            "difficulty": "Medium",
            "expected_answer": (
                "The frontend sends HTTP requests to backend API "
                "endpoints. The backend processes requests and "
                "usually returns JSON responses."
            ),
            "keywords": [
                "http", "api", "request",
                "response", "json", "backend"
            ],
            "options": []
        },
        {
            "question": "What is database normalization?",
            "difficulty": "Medium",
            "expected_answer": (
                "Normalization organizes relational database tables "
                "to reduce redundancy and improve data integrity."
            ),
            "keywords": [
                "normalization", "redundancy", "database",
                "tables", "data integrity"
            ],
            "options": []
        },
        {
            "question": "What is JWT authentication?",
            "difficulty": "Medium",
            "expected_answer": (
                "JWT is a token-based authentication mechanism. "
                "A server issues a signed token that a client "
                "can send with subsequent requests."
            ),
            "keywords": [
                "jwt", "token", "authentication",
                "authorization", "signature", "client"
            ],
            "options": []
        },
        {
            "question": "What is the purpose of MVC architecture?",
            "difficulty": "Hard",
            "expected_answer": (
                "MVC separates an application into Model, View and "
                "Controller components, helping organize data, "
                "presentation and request handling."
            ),
            "keywords": [
                "mvc", "model", "view",
                "controller", "separation", "architecture"
            ],
            "options": []
        }
    ],

    "Software Tester": [
        {
            "question": "What is software testing?",
            "difficulty": "Easy",
            "expected_answer": (
                "Software testing evaluates an application to identify "
                "defects and verify that it meets specified requirements."
            ),
            "keywords": [
                "testing", "defects", "requirements",
                "quality", "verification", "validation"
            ],
            "options": []
        },
        {
            "question": "What is the difference between manual and automation testing?",
            "difficulty": "Easy",
            "expected_answer": (
                "Manual testing is performed by testers without scripts "
                "automating execution. Automation testing uses tools "
                "and scripts to execute test cases."
            ),
            "keywords": [
                "manual", "automation", "test cases",
                "scripts", "tools", "execution"
            ],
            "options": []
        },
        {
            "question": "What is the software testing life cycle?",
            "difficulty": "Medium",
            "expected_answer": (
                "STLC includes requirement analysis, test planning, "
                "test case development, environment setup, execution "
                "and test closure."
            ),
            "keywords": [
                "stlc", "requirement analysis", "planning",
                "test cases", "execution", "closure"
            ],
            "options": []
        },
        {
            "question": "What is regression testing?",
            "difficulty": "Medium",
            "expected_answer": (
                "Regression testing checks that existing functionality "
                "continues to work after code changes or bug fixes."
            ),
            "keywords": [
                "regression", "existing functionality",
                "code changes", "bug fixes", "retesting"
            ],
            "options": []
        },
        {
            "question": "What is the difference between severity and priority?",
            "difficulty": "Hard",
            "expected_answer": (
                "Severity describes the impact of a defect on the system. "
                "Priority describes how urgently it should be fixed."
            ),
            "keywords": [
                "severity", "priority", "impact",
                "urgency", "defect", "fix"
            ],
            "options": []
        }
    ]
}


# =====================================================
# RAPID-FIRE QUESTIONS
# =====================================================

RAPID_QUESTIONS = {

    "Software Developer": [
        {
            "question": "What does OOP stand for?",
            "difficulty": "Easy",
            "expected_answer": "Object-Oriented Programming.",
            "keywords": ["object", "oriented", "programming"],
            "options": []
        },
        {
            "question": "What is the time complexity of binary search?",
            "difficulty": "Easy",
            "expected_answer": "O(log n).",
            "keywords": ["o(log n)", "logarithmic"],
            "options": []
        },
        {
            "question": "What does SQL stand for?",
            "difficulty": "Easy",
            "expected_answer": "Structured Query Language.",
            "keywords": ["structured", "query", "language"],
            "options": []
        },
        {
            "question": "What is an algorithm?",
            "difficulty": "Easy",
            "expected_answer": "A finite sequence of steps to solve a problem.",
            "keywords": ["steps", "problem", "solution"],
            "options": []
        },
        {
            "question": "What does API stand for?",
            "difficulty": "Easy",
            "expected_answer": "Application Programming Interface.",
            "keywords": ["application", "programming", "interface"],
            "options": []
        }
    ],

    "Web Developer": [
        {
            "question": "What does HTML stand for?",
            "difficulty": "Easy",
            "expected_answer": "HyperText Markup Language.",
            "keywords": ["hypertext", "markup", "language"],
            "options": []
        },
        {
            "question": "Which language styles web pages?",
            "difficulty": "Easy",
            "expected_answer": "CSS.",
            "keywords": ["css", "cascading style sheets"],
            "options": []
        },
        {
            "question": "What does DOM stand for?",
            "difficulty": "Easy",
            "expected_answer": "Document Object Model.",
            "keywords": ["document", "object", "model"],
            "options": []
        },
        {
            "question": "What does HTTP stand for?",
            "difficulty": "Easy",
            "expected_answer": "Hypertext Transfer Protocol.",
            "keywords": ["hypertext", "transfer", "protocol"],
            "options": []
        },
        {
            "question": "What is JavaScript mainly used for?",
            "difficulty": "Easy",
            "expected_answer": "Adding interactivity and behavior to web pages.",
            "keywords": ["interactivity", "behavior", "web pages"],
            "options": []
        }
    ],

    "Java Developer": [
        {
            "question": "What does JVM stand for?",
            "difficulty": "Easy",
            "expected_answer": "Java Virtual Machine.",
            "keywords": ["java", "virtual", "machine"],
            "options": []
        },
        {
            "question": "Which keyword is used for inheritance in Java?",
            "difficulty": "Easy",
            "expected_answer": "extends.",
            "keywords": ["extends"],
            "options": []
        },
        {
            "question": "Is Java platform independent?",
            "difficulty": "Easy",
            "expected_answer": "Yes, Java bytecode runs on a compatible JVM.",
            "keywords": ["platform independent", "bytecode", "jvm"],
            "options": []
        },
        {
            "question": "What is a constructor?",
            "difficulty": "Easy",
            "expected_answer": "A special member used to initialize objects.",
            "keywords": ["initialize", "object", "constructor"],
            "options": []
        },
        {
            "question": "Which keyword creates an object?",
            "difficulty": "Easy",
            "expected_answer": "new.",
            "keywords": ["new"],
            "options": []
        }
    ],

    "Python Developer": [
        {
            "question": "Which keyword defines a function in Python?",
            "difficulty": "Easy",
            "expected_answer": "def.",
            "keywords": ["def"],
            "options": []
        },
        {
            "question": "Are Python lists mutable?",
            "difficulty": "Easy",
            "expected_answer": "Yes.",
            "keywords": ["yes", "mutable"],
            "options": []
        },
        {
            "question": "Which keyword handles exceptions?",
            "difficulty": "Easy",
            "expected_answer": "try and except.",
            "keywords": ["try", "except"],
            "options": []
        },
        {
            "question": "What is the extension of a Python file?",
            "difficulty": "Easy",
            "expected_answer": ".py.",
            "keywords": [".py", "py"],
            "options": []
        },
        {
            "question": "What does pip do?",
            "difficulty": "Easy",
            "expected_answer": "Installs and manages Python packages.",
            "keywords": ["install", "packages", "python"],
            "options": []
        }
    ],

    "Data Analyst": [
        {
            "question": "What does SQL stand for?",
            "difficulty": "Easy",
            "expected_answer": "Structured Query Language.",
            "keywords": ["structured", "query", "language"],
            "options": []
        },
        {
            "question": "What is the median?",
            "difficulty": "Easy",
            "expected_answer": "The middle value in sorted data.",
            "keywords": ["middle", "sorted", "value"],
            "options": []
        },
        {
            "question": "What does CSV stand for?",
            "difficulty": "Easy",
            "expected_answer": "Comma-Separated Values.",
            "keywords": ["comma", "separated", "values"],
            "options": []
        },
        {
            "question": "Which Python library is used for tabular data?",
            "difficulty": "Easy",
            "expected_answer": "Pandas.",
            "keywords": ["pandas"],
            "options": []
        },
        {
            "question": "What is a dashboard?",
            "difficulty": "Easy",
            "expected_answer": "A visual display of important metrics and information.",
            "keywords": ["visual", "metrics", "information"],
            "options": []
        }
    ],

    "AI / ML Engineer": [
        {
            "question": "What does ML stand for?",
            "difficulty": "Easy",
            "expected_answer": "Machine Learning.",
            "keywords": ["machine", "learning"],
            "options": []
        },
        {
            "question": "What is a training dataset?",
            "difficulty": "Easy",
            "expected_answer": "Data used to train a machine learning model.",
            "keywords": ["data", "train", "model"],
            "options": []
        },
        {
            "question": "What is overfitting?",
            "difficulty": "Easy",
            "expected_answer": "A model fits training data too closely and generalizes poorly.",
            "keywords": ["training", "generalization", "unseen"],
            "options": []
        },
        {
            "question": "What does NLP stand for?",
            "difficulty": "Easy",
            "expected_answer": "Natural Language Processing.",
            "keywords": ["natural", "language", "processing"],
            "options": []
        },
        {
            "question": "What is a neural network?",
            "difficulty": "Easy",
            "expected_answer": "A model inspired by interconnected biological neurons.",
            "keywords": ["neurons", "network", "model"],
            "options": []
        }
    ],

    "Full Stack Developer": [
        {
            "question": "What does CRUD stand for?",
            "difficulty": "Easy",
            "expected_answer": "Create, Read, Update and Delete.",
            "keywords": ["create", "read", "update", "delete"],
            "options": []
        },
        {
            "question": "What does JWT stand for?",
            "difficulty": "Easy",
            "expected_answer": "JSON Web Token.",
            "keywords": ["json", "web", "token"],
            "options": []
        },
        {
            "question": "What is an API?",
            "difficulty": "Easy",
            "expected_answer": "An interface that allows software systems to communicate.",
            "keywords": ["interface", "systems", "communicate"],
            "options": []
        },
        {
            "question": "What is a database?",
            "difficulty": "Easy",
            "expected_answer": "An organized collection of data.",
            "keywords": ["organized", "collection", "data"],
            "options": []
        },
        {
            "question": "What does MVC stand for?",
            "difficulty": "Easy",
            "expected_answer": "Model View Controller.",
            "keywords": ["model", "view", "controller"],
            "options": []
        }
    ],

    "Software Tester": [
        {
            "question": "What is a test case?",
            "difficulty": "Easy",
            "expected_answer": "A set of conditions and steps to verify functionality.",
            "keywords": ["conditions", "steps", "verify"],
            "options": []
        },
        {
            "question": "What is a bug?",
            "difficulty": "Easy",
            "expected_answer": "A defect or error in software.",
            "keywords": ["defect", "error", "software"],
            "options": []
        },
        {
            "question": "What is regression testing?",
            "difficulty": "Easy",
            "expected_answer": "Testing existing functionality after code changes.",
            "keywords": ["existing", "functionality", "changes"],
            "options": []
        },
        {
            "question": "What is automation testing?",
            "difficulty": "Easy",
            "expected_answer": "Using tools and scripts to execute tests.",
            "keywords": ["tools", "scripts", "execute", "tests"],
            "options": []
        },
        {
            "question": "What does QA stand for?",
            "difficulty": "Easy",
            "expected_answer": "Quality Assurance.",
            "keywords": ["quality", "assurance"],
            "options": []
        }
    ]
}


# =====================================================
# GET QUESTIONS FOR SELECTED ROLE AND MODE
# =====================================================

def get_questions(job_role, interview_mode, total=5):

    if job_role not in TECHNICAL_QUESTIONS:
        raise ValueError("Invalid job role selected.")

    if interview_mode not in ["technical", "hr", "rapid"]:
        raise ValueError("Invalid interview mode selected.")

    if not isinstance(total, int) or not 1 <= total <= 10:
        raise ValueError("Question count must be between 1 and 10.")

    if interview_mode == "technical":
        question_pool = TECHNICAL_QUESTIONS[job_role]

    elif interview_mode == "hr":
        question_pool = HR_QUESTIONS

    else:
        question_pool = RAPID_QUESTIONS[job_role]

    selected_questions = random.sample(
        question_pool,
        min(total, len(question_pool))
    )

    # Return separate copies so callers cannot modify the question bank
    return [
        {
            **question,
            "options": list(question.get("options", [])),
            "keywords": list(question["keywords"])
        }
        for question in selected_questions
    ]
