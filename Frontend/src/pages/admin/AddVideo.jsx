
import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/dashboard/Sidebar";
import "./AddVideo.css";

function AddVideo() {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        title: "",
        description: "",
        subject: "",
        youtubeUrl: ""
    });

    // Fetch all subjects when the page loads
    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                setError("");

                const response = await API.get("/admin/subjects");

                setSubjects(response.data.subjects || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load subjects."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSubjects();
    }, []);

    // Handle form input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Submit video details to backend
    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setError("");

        if (
            !form.title.trim() ||
            !form.subject ||
            !form.youtubeUrl.trim()
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        try {
            setUploading(true);

            const response = await API.post("/videos", {
                title: form.title.trim(),
                description: form.description.trim(),
                subject: form.subject,
                youtubeUrl: form.youtubeUrl.trim()
            });

            setMessage(
                response.data.message || "Video added successfully!"
            );

            // Reset form after successful upload
            setForm({
                title: "",
                description: "",
                subject: "",
                youtubeUrl: ""
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to upload video. Please try again."
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="add-video-layout">

            {/* Admin Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="add-video-page">
                <div className="add-video-container">

                    <div className="add-video-header">
                        <p className="add-video-eyebrow">
                            ADMIN PANEL
                        </p>

                        <h1>Add YouTube Video</h1>

                        <p className="add-video-subtitle">
                            Add educational videos to the appropriate subjects.
                        </p>
                    </div>

                    {loading ? (
                        <p>Loading subjects...</p>
                    ) : (
                        <form onSubmit={handleSubmit}>

                            {/* Video Title */}
                            <label htmlFor="title">
                                Video Title *
                            </label>

                            <input
                                id="title"
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="Enter video title"
                                required
                            />

                            {/* Description */}
                            <label htmlFor="description">
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Enter video description"
                                rows="4"
                            />

                            {/* Subject Selection */}
                            <label htmlFor="subject">
                                Select Subject *
                            </label>

                            <select
                                id="subject"
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                required
                            >
                                <option value="">
                                    Choose a subject
                                </option>

                                {subjects.map((subject) => (
                                    <option
                                        key={subject._id}
                                        value={subject._id}
                                    >
                                        {subject.subjectCode} - {subject.subjectName}
                                    </option>
                                ))}
                            </select>

                            {subjects.length === 0 && (
                                <p>
                                    No subjects found. Add subjects before uploading videos.
                                </p>
                            )}

                            {/* YouTube URL */}
                            <label htmlFor="youtubeUrl">
                                YouTube URL *
                            </label>

                            <input
                                id="youtubeUrl"
                                type="url"
                                name="youtubeUrl"
                                value={form.youtubeUrl}
                                onChange={handleChange}
                                placeholder="https://www.youtube.com/watch?v=..."
                                required
                            />

                            {/* Success Message */}
                            {message && (
                                <p className="add-video-success">
                                    {message}
                                </p>
                            )}

                            {/* Error Message */}
                            {error && (
                                <p className="add-video-error">
                                    {error}
                                </p>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={uploading || subjects.length === 0}
                            >
                                {uploading
                                    ? "Uploading..."
                                    : "Upload Video"}
                            </button>

                        </form>
                    )}
                </div>
            </main>
        </div>
    );
}

export default AddVideo;
