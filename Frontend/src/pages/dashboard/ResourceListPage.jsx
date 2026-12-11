
import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/dashboard/Sidebar";
import "./ResourceListPage.css";

function ResourceListPage({ resourceType, pageTitle, pageDescription }) {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchResources = async () => {
            setLoading(true);
            setError("");

            try {
                // Get the logged-in student's enrolled subjects.
                const profileResponse = await API.get("/profile");

                const subjects = profileResponse.data.user.subjects || [];

                if (subjects.length === 0) {
                    setResources([]);
                    return;
                }

                // Fetch resources for each enrolled subject.
                const results = await Promise.allSettled(
                    subjects.map(async (subject) => {
                        const response = await API.get(
                            `/resources/subject/${subject._id}`
                        );

                        return (response.data.resources || [])
                            .filter(
                                (resource) =>
                                    resource.resourceType === resourceType
                            )
                            .map((resource) => ({
                                ...resource,
                                subjectName: subject.subjectName,
                                subjectCode: subject.subjectCode
                            }));
                    })
                );

                const allResources = results
                    .filter((result) => result.status === "fulfilled")
                    .flatMap((result) => result.value);

                setResources(allResources);

                if (results.every((result) => result.status === "rejected")) {
                    setError("Unable to load resources. Please try again.");
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your resources."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchResources();
    }, [resourceType]);

    return (
        <div className="resource-list-layout">
            <Sidebar />

            <main className="resource-list-main">
                <header className="resource-list-header">
                    <p className="resource-list-eyebrow">
                        SEMP​​REP STUDENT PORTAL
                    </p>

                    <h1>{pageTitle}</h1>

                    <p>{pageDescription}</p>
                </header>

                <section className="resource-list-content">
                    <div className="resource-list-heading">
                        <div>
                            <h2>Your Resources</h2>
                            <p>
                                {resources.length}{" "}
                                {resources.length === 1
                                    ? "resource"
                                    : "resources"}{" "}
                                available
                            </p>
                        </div>
                    </div>

                    {loading && (
                        <p className="resource-list-message">
                            Loading your resources...
                        </p>
                    )}

                    {error && (
                        <p className="resource-list-error">
                            {error}
                        </p>
                    )}

                    {!loading && !error && resources.length === 0 && (
                        <div className="resource-list-empty">
                            <span>▤</span>
                            <h3>No resources available yet</h3>
                            <p>
                                Your admin has not uploaded any{" "}
                                {resourceType === "notes" ? "notes" : "PYQs"}{" "}
                                for your subjects yet.
                            </p>
                        </div>
                    )}

                    {!loading && resources.length > 0 && (
                        <div className="resource-list-grid">
                            {resources.map((resource) => (
                                <article
                                    className="resource-list-card"
                                    key={resource._id}
                                >
                                    <div className="resource-list-card-top">
                                        <span className="resource-list-icon">
                                            {resourceType === "notes" ? "▤" : "▣"}
                                        </span>

                                        <span className="resource-subject-tag">
                                            {resource.subjectCode}
                                        </span>
                                    </div>

                                    <p className="resource-subject-name">
                                        {resource.subjectName}
                                    </p>

                                    <h3>{resource.title}</h3>

                                    <p className="resource-description">
                                        {resource.description ||
                                            "No description provided."}
                                    </p>

                                    <a
                                        href={resource.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="resource-list-view-button"
                                    >
                                        View PDF ↗
                                    </a>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default ResourceListPage;
