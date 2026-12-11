
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Sidebar from "../../components/dashboard/Sidebar";
import "./Subjects.css";

function Subjects() {
    const navigate = useNavigate();

    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const response = await API.get("/profile");
                setSubjects(response.data.user.subjects || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your subjects."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSubjects();
    }, []);

    const openSubject = (subjectId) => {
        navigate(`/dashboard/subjects/${subjectId}`);
    };

    return (
        <div className="subjects-layout">
            <Sidebar />

            <main className="subjects-main">
                <div className="subjects-header">
                    <p className="subjects-eyebrow">
                        YOUR ACADEMICS
                    </p>

                    <h1>My Subjects</h1>

                    <p className="subjects-subtitle">
                        All your enrolled subjects in one place.
                    </p>
                </div>

                {loading && (
                    <p className="subjects-message">
                        Loading your subjects...
                    </p>
                )}

                {error && (
                    <p className="subjects-error">
                        {error}
                    </p>
                )}

                {!loading && !error && subjects.length === 0 && (
                    <p className="subjects-message">
                        No subjects found. Please complete your academic profile.
                    </p>
                )}

                {!loading && !error && subjects.length > 0 && (
                    <>
                        <div className="subjects-count">
                            <span>{subjects.length}</span>
                            <p>Enrolled Subjects</p>
                        </div>

                        <div className="subjects-grid">
                            {subjects.map((subject) => (
                                <div
                                    className="my-subject-card"
                                    key={subject._id}
                                    onClick={() => openSubject(subject._id)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(event) => {
                                        if (
                                            event.key === "Enter" ||
                                            event.key === " "
                                        ) {
                                            event.preventDefault();
                                            openSubject(subject._id);
                                        }
                                    }}
                                >
                                    <div className="subject-card-top">
                                        <span className="subject-code">
                                            {subject.subjectCode}
                                        </span>

                                        <span className="subject-card-icon">
                                            ▤
                                        </span>
                                    </div>

                                    <h2>{subject.subjectName}</h2>

                                    <div className="subject-card-footer">
                                        <span>Semester 3</span>

                                        <span className="subject-status">
                                            Enrolled
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default Subjects;
