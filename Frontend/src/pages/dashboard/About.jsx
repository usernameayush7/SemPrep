
import "./About.css";

function About() {
    return (
        <div className="about-page">
            <div className="about-card">

                <p className="about-label">THE CREATOR</p>

                <div className="about-profile">
                    <img
                        src="/ayush-profile.webp.png"
                        alt="Ayush Ranjan"
                        className="about-profile-image"
                    />

                    <div className="about-profile-info">
                        <h1>Hey, I'm Ayush 👋</h1>
                        <h2>Creator of SemPrep</h2>
                        <p className="about-role">
                            Student Developer | Full Stack Developer
                        </p>
                    </div>
                </div>

                <div className="about-divider"></div>

                <p className="about-description">
                    I'm a student and developer who built SemPrep
                    to make academic resources easier to access
                    and organize.
                </p>

                <p className="about-description">
                    This project is a part of my journey as a
                    software developer. I'm continuously learning,
                    building and improving.
                </p>

                <div className="about-social-links">

                    <a
                        href="https://www.linkedin.com/in/ayush-ranjan-621106395/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="linkedin-button"
                    >
                        <span>in</span>
                        Connect on LinkedIn
                    </a>

                    <a
                        href="https://github.com/usernameayush7/SemPrep"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="github-star-button"
                    >
                        <span>★</span>
                        Give SemPrep a Star
                    </a>

                </div>

                <p className="about-footer">
                    Built with curiosity and code.
                </p>

            </div>
        </div>
    );
}

export default About;
