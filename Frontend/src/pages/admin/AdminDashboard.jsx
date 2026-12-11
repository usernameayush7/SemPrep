
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/dashboard/Sidebar";
import "./AdminDashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const managementOptions = [
        {
            title: "Add Videos",
            description: "Add educational YouTube videos to subjects.",
            icon: "▶",
            action: () => navigate("/admin/add-video"),
            available: true
        },
        {
            title: "Upload Notes & PYQs",
            description: "Upload subject-wise notes and previous year question papers.",
            icon: "▧",
            action: () => navigate("/admin/upload-resource"),
            available: true
        },
        {
            title: "Manage Resources",
            description: "View and manage uploaded learning resources.",
            icon: "▣",
            available: false
        }
    ];

    return (
        <div className="admin-layout">
            <Sidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <p className="admin-eyebrow">
                            SEMP​​REP ADMINISTRATION
                        </p>

                        <h1>Admin Dashboard</h1>

                        <p>
                            Welcome, {user?.name || "Admin"}.
                            Manage academic resources from here.
                        </p>
                    </div>

                    <div className="admin-role">
                        <span>●</span> Administrator
                    </div>
                </header>

                <section className="admin-welcome">
                    <div>
                        <p>RESOURCE MANAGEMENT</p>

                        <h2>Manage your learning resources.</h2>

                        <span>
                            Add and organize educational content for SemPrep students.
                        </span>
                    </div>
                </section>

                <section className="admin-section">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Management</h2>
                            <p>Choose what you want to manage.</p>
                        </div>
                    </div>

                    <div className="admin-options-grid">
                        {managementOptions.map((option) => (
                            <div
                                className="admin-option-card"
                                key={option.title}
                            >
                                <div className="admin-option-top">
                                    <span className="admin-option-icon">
                                        {option.icon}
                                    </span>

                                    {!option.available && (
                                        <span className="admin-coming-soon">
                                            Coming soon
                                        </span>
                                    )}
                                </div>

                                <h3>{option.title}</h3>

                                <p>{option.description}</p>

                                {option.available ? (
                                    <button
                                        onClick={option.action}
                                        className="admin-option-button"
                                    >
                                        Open section →
                                    </button>
                                ) : (
                                    <button
                                        className="admin-option-button disabled"
                                        disabled
                                    >
                                        Not available yet
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default AdminDashboard;
