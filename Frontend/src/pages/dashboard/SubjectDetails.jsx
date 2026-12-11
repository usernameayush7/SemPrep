
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Sidebar from "../../components/dashboard/Sidebar";
import "./SubjectDetails.css";

const resourceCategories = [
    {
        type: "notes",
        title: "Notes",
        description: "Lecture notes and subject study notes.",
        icon: "▤"
    },
    {
        type: "pyq",
        title: "Previous Year Questions",
        description: "Previous year question papers for practice.",
        icon: "▣"
    },
    {
        type: "study-material",
        title: "Study Material",
        description: "Additional learning resources.",
        icon: "✦"
    }
];

function SubjectDetails() {
    const { subjectId } = useParams();
    const navigate = useNavigate();

    const [subject, setSubject] = useState(null);
    const [resources, setResources] = useState([]);
    const [videos, setVideos] = useState([]);

    const [loading, setLoading] = useState(true);
    const [resourceError, setResourceError] = useState("");
    const [videoError, setVideoError] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSubjectContent = async () => {
            setLoading(true);
            setError("");
            setResourceError("");
            setVideoError("");

            try {
                const profileResponse = await API.get("/profile");

                const studentSubjects =
                    profileResponse.data.user.subjects || [];

                const selectedSubject = studentSubjects.find(
                    (item) => item._id === subjectId
                );

                if (!selectedSubject) {
                    setError("Subject not found in your profile.");
                    return;
                }

                setSubject(selectedSubject);

                // Fetch PDFs and videos independently.
                const [resourceResult, videoResult] =
                    await Promise.allSettled([
                        API.get(`/resources/subject/${subjectId}`),
                        API.get(`/videos/subject/${subjectId}`)
                    ]);

                if (resourceResult.status === "fulfilled") {
                    setResources(
                        resourceResult.value.data.resources || []
                    );
                } else {
                    setResourceError(
                        resourceResult.reason.response?.data?.message ||
                        "Unable to load learning resources."
                    );
                }

                if (videoResult.status === "fulfilled") {
                    setVideos(
                        videoResult.value.data.videos || []
                    );
                } else {
                    setVideoError(
                        videoResult.reason.response?.data?.message ||
                        "Unable to load video lectures."
                    );
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load subject details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSubjectContent();
    }, [subjectId]);

    return (
        <div className="subject-details-layout">
            <Sidebar />

            <main className="subject-details-main">
                <button
                    className="back-to-subjects"
                    onClick={() => navigate("/dashboard/subjects")}
                >
                    ← Back to My Subjects
                </button>

                {loading && (
                    <p className="detail-message">
                        Loading subject...
                    </p>
                )}

                {error && (
                    <p className="detail-error">{error}</p>
                )}

                {!loading && subject && (
                    <>
                        <section className="subject-detail-header">
                            <p className="detail-eyebrow">
                                SUBJECT OVERVIEW
                            </p>

                            <span className="detail-subject-code">
                                {subject.subjectCode}
                            </span>

                            <h1>{subject.subjectName}</h1>

                            <p>
                                Your learning space for notes, previous year
                                questions and study resources.
                            </p>
                        </section>

                        {/* PDF RESOURCE CATEGORIES */}
                        <section className="subject-resource-section">
                            <div className="resource-section-heading">
                                <div>
                                    <h2>Learning Resources</h2>
                                    <p>
                                        Notes, PYQs and study material for this subject.
                                    </p>
                                </div>
                            </div>

                            {resourceError && (
                                <p className="detail-error">
                                    {resourceError}
                                </p>
                            )}

                            <div className="subject-resource-grid">
                                {resourceCategories.map((category) => {
                                    const categoryResources = resources.filter(
                                        (resource) =>
                                            resource.resourceType === category.type
                                    );

                                    return (
                                        <div
                                            className="resource-card"
                                            key={category.type}
                                        >
                                            <span className="resource-icon">
                                                {category.icon}
                                            </span>

                                            <h2>{category.title}</h2>

                                            <p>{category.description}</p>

                                            <span className="resource-count">
                                                {categoryResources.length}{" "}
                                                {categoryResources.length === 1
                                                    ? "resource"
                                                    : "resources"}
                                            </span>

                                            {categoryResources.length > 0 ? (
                                                <div className="resource-list">
                                                    {categoryResources.map(
                                                        (resource) => (
                                                            <div
                                                                className="resource-item"
                                                                key={resource._id}
                                                            >
                                                                <div className="resource-item-info">
                                                                    <strong>
                                                                        {resource.title}
                                                                    </strong>

                                                                    {resource.description && (
                                                                        <p>
                                                                            {resource.description}
                                                                        </p>
                                                                    )}

                                                                    <span>
                                                                        {resource.fileName}
                                                                    </span>
                                                                </div>

                                                                <a
                                                                    href={resource.fileUrl}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="resource-open-button"
                                                                >
                                                                    View PDF ↗
                                                                </a>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="empty-resource">
                                                    No resources uploaded yet.
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* VIDEO LECTURES */}
                        <section className="subject-videos-section">
                            <div className="resource-section-heading">
                                <div>
                                    <h2>Video Lectures</h2>
                                    <p>
                                        Watch educational videos for this subject.
                                    </p>
                                </div>
                            </div>

                            {videoError && (
                                <p className="detail-error">
                                    {videoError}
                                </p>
                            )}

                            {videos.length === 0 ? (
                                <p className="empty-resource">
                                    No video lectures uploaded yet.
                                </p>
                            ) : (
                                <div className="videos-grid">
                                    {videos.map((video) => (
                                        <div
                                            className="video-card"
                                            key={video._id}
                                        >
                                            <div className="video-card-icon">
                                                ▶
                                            </div>

                                            <h3>{video.title}</h3>

                                            <p>
                                                {video.description ||
                                                    "Watch this lecture to understand the topic."}
                                            </p>

                                            <a
                                                href={video.youtubeUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Watch Video ↗
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default SubjectDetails;
