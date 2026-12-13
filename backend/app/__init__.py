
from flask import Flask, jsonify, render_template
from sqlalchemy import text

from config import Config

from app.extensions import db, migrate, bcrypt, jwt

from app.models import Student, Resume, OpportunitySkill

from app.routes.auth import auth_bp
from app.routes.profile import profile_bp
from app.routes.resume import resume_bp
from app.routes.student_skills import student_skills_bp
from app.routes.jobs import jobs_bp
from app.routes.dashboard import dashboard_bp
from app.routes.skill_gap import skill_gap_bp
from app.routes.interview import interview_bp
from app.routes.assessment import assessment_bp
from app.routes.progress import progress_bp


def create_app():

    app = Flask(__name__)

    # LOAD CONFIGURATION
    app.config.from_object(Config)

    # INITIALIZE EXTENSIONS
    db.init_app(app)
    migrate.init_app(app, db)
    bcrypt.init_app(app)
    jwt.init_app(app)

    # REGISTER API BLUEPRINTS
    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(resume_bp)
    app.register_blueprint(student_skills_bp)
    app.register_blueprint(jobs_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(skill_gap_bp)
    app.register_blueprint(interview_bp)
    app.register_blueprint(assessment_bp)
    app.register_blueprint(progress_bp)

    # HOME PAGE
    @app.route("/", methods=["GET"])
    def home():
        return render_template("index.html")

    # DASHBOARD PAGE
    @app.route("/dashboard", methods=["GET"])
    def dashboard_page():
        return render_template("dashboard.html")

    # RESUME PAGE
    @app.route("/resume", methods=["GET"])
    def resume_page():
        return render_template("resume.html")

    # PROFILE PAGE
    @app.route("/profile", methods=["GET"])
    def profile_page():
        return render_template("profile.html")

    # SKILL GAP ANALYSIS PAGE
    @app.route("/skill-gap", methods=["GET"])
    def skill_gap_page():
        return render_template("skillgapanalysis.html")

    # ANALYSIS HISTORY PAGE
    @app.route("/analysis-history", methods=["GET"])
    def analysis_history_page():
        return render_template("analysis_history.html")

    # ASSESSMENT PAGE
    @app.route("/assessment", methods=["GET"])
    def assessment_page():
        return render_template("assessment.html")

    # INTERVIEW STUDIO PAGE
    @app.route("/interview", methods=["GET"])
    def interview_page():
        return render_template("interview.html")

    # SKILL PROGRESS TRACKER PAGE
    @app.route("/progress", methods=["GET"])
    def progress_page():
        return render_template("progress.html")

    # EXPLORE LIVE JOB OPPORTUNITIES PAGE

    # DATABASE CONNECTION TEST
    @app.route("/api/test-db", methods=["GET"])
    def test_db():

        try:
            db.session.execute(text("SELECT 1"))

            return jsonify({
                "status": "success",
                "message": "Flask connected to MySQL successfully!"
            }), 200

        except Exception:

            db.session.rollback()

            app.logger.exception(
                "Database connection test failed"
            )

            return jsonify({
                "status": "error",
                "message": "Database connection failed."
            }), 500

    return app
