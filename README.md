\# AI Skill Gap Analyser



An AI-powered web application that helps students identify skill gaps between their existing skills and industry job requirements. It provides personalized learning recommendations to improve technical skills and career readiness.



\## 🚀 Features



\- \*\*User Authentication:\*\* Student registration and login.

\- \*\*Student Profile:\*\* Manage personal and academic information.

\- \*\*Resume Analysis:\*\* Upload resumes and extract relevant skills.

\- \*\*Live Job Opportunities:\*\* Fetch job listings using the Adzuna API.

\- \*\*Skill Gap Analysis:\*\* Compare student skills with job requirements.

\- \*\*Skill Matching:\*\* Identify matched and missing skills.

\- \*\*Learning Recommendations:\*\* Suggest learning resources for missing skills.

\- \*\*Readiness Assessment:\*\* Evaluate students' preparation.

\- \*\*Interview Preparation:\*\* Practice interview questions and evaluate answers.

\- \*\*Progress Tracking:\*\* Monitor learning progress and skill development.

\- \*\*Dashboard:\*\* View profile details, job matches, and learning progress.



\## 🛠️ Technologies Used



\*\*Frontend\*\*

\- HTML

\- CSS

\- JavaScript



\*\*Backend\*\*

\- Python

\- Flask

\- Flask-JWT-Extended



\*\*Database\*\*

\- MySQL

\- SQLAlchemy

\- Flask-Migrate



\*\*External API\*\*

\- Adzuna Job Search API



\## 📁 Project Structure



```text

AI-Skill-Gap-Analyser/

│

├── .gitignore

│

└── backend/

&#x20;   ├── app/

&#x20;   │   ├── models/

&#x20;   │   ├── routes/

&#x20;   │   ├── services/

&#x20;   │   ├── static/

&#x20;   │   └── templates/

&#x20;   │

&#x20;   ├── migrations/

&#x20;   ├── uploads/

&#x20;   ├── config.py

&#x20;   ├── requirements.txt

&#x20;   └── run.py

```



\## ⚙️ Installation and Setup



\### 1. Clone the repository



```bash

git clone https://github.com/keerthiv2826-blip/AI-Skill-Gap-Analyser.git

```



\### 2. Navigate to the backend folder



```bash

cd AI-Skill-Gap-Analyser/backend

```



\### 3. Create a virtual environment



```bash

python -m venv venv

```



\### 4. Activate the virtual environment



\*\*Windows:\*\*



```cmd

venv\\Scripts\\activate

```



\### 5. Install dependencies



```bash

pip install -r requirements.txt

```



\### 6. Configure environment variables



Create a `.env` file inside the backend folder and configure the required database credentials, Flask settings, secret keys, and Adzuna API credentials.



Do not upload your `.env` file to GitHub.



\### 7. Set up the MySQL database



Create the required MySQL database and configure the database connection in your environment settings.



\### 8. Run the application



```bash

python run.py

```



Open the local URL displayed in your terminal in a web browser.



\## 🔐 Security



\- Environment variables are excluded from version control.

\- Uploaded resumes are excluded from the Git repository.

\- Authentication is handled using JWT.



\## 🎯 Project Objective



The main objective of AI Skill Gap Analyser is to bridge the gap between students' current technical skills and industry requirements through AI-based skill analysis, personalized learning recommendations, and continuous progress tracking.



\## 👩‍💻 Author



\*\*Kavana H\*\*



GitHub: \[keerthiv2826-blip](https://github.com/keerthiv2826-blip)



\---



\*AI Skill Gap Analyser – Identify your skill gaps. Improve your skills. Get career-ready.\*

