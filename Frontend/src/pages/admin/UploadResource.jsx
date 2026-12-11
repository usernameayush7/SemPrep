
import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/dashboard/Sidebar";
import "./UploadResource.css";

function UploadResource() {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        title: "",
        description: "",
        subject: "",
        resourceType: "notes",
        file: null
    });

    useEffect(() => {
        const fetchSubjects = async () => {
            try {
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

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];

        setError("");
        setMessage("");

        if (!file) return;

        if (
            file.type !== "application/pdf" ||
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            setError("Only PDF files are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("File size must be below 10 MB.");
            event.target.value = "";
            return;
        }

        setForm((prev) => ({
            ...prev,
            file
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setError("");

        if (
            !form.title.trim() ||
            !form.subject ||
            !form.resourceType ||
            !form.file
        ) {
            setError("Please complete all required fields.");
            return;
        }

        const formData = new FormData();

        formData.append("title", form.title.trim());
        formData.append("description", form.description.trim());
        formData.append("subject", form.subject);
        formData.append("resourceType", form.resourceType);
        formData.append("file", form.file);

        try {
            setUploading(true);

            const response = await API.post(
                "/resources",
                formData
            );

            setMessage(response.data.message);

            setForm({
                title: "",
                description: "",
                subject: "",
                resourceType: "notes",
                file: null
            });

            const fileInput = document.getElementById("resource-file");

            if (fileInput) {
                fileInput.value = "";
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to upload resource."
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="upload-resource-layout">
            <Sidebar />

            <main className="upload-resource-main">
                <div className="upload-resource-container">

                    <p className="upload-eyebrow">ADMIN PANEL</p>

                    <h1>Upload Learning Resources</h1>

                    <p className="upload-subtitle">
                        Upload subject-wise notes and previous year question papers.
                    </p>

                    {loading ? (
                        <p>Loading subjects...</p>
                    ) : (
                        <form
                            className="resource-upload-form"
                            onSubmit={handleSubmit}
                        >
                            <label htmlFor="title">
                                Resource Title *
                            </label>

                            <input
                                id="title"
                                name="title"
                                type="text"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="e.g. Unit 1 Notes"
                                required
                            />

                            <label htmlFor="description">
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe this resource"
                                rows="4"
                            />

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

                            <label htmlFor="resourceType">
                                Resource Type *
                            </label>

                            <select
                                id="resourceType"
                                name="resourceType"
                                value={form.resourceType}
                                onChange={handleChange}
                            >
                                <option value="notes">Notes</option>
                                <option value="pyq">
                                    Previous Year Questions
                                </option>
                                <option value="study-material">
                                    Study Material
                                </option>
                            </select>

                            <label htmlFor="resource-file">
                                Select PDF *
                            </label>

                            <input
                                id="resource-file"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handleFileChange}
                                required
                            />

                            {form.file && (
                                <p className="selected-file">
                                    Selected: {form.file.name}
                                </p>
                            )}

                            {message && (
                                <p className="resource-success">
                                    {message}
                                </p>
                            )}

                            {error && (
                                <p className="resource-error">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={uploading || subjects.length === 0}
                            >
                                {uploading
                                    ? "Uploading PDF..."
                                    : "Upload Resource"}
                            </button>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
}

export default UploadResource;
