
import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/dashboard/Sidebar";
import "./Dashboard.css";

function Dashboard() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("/profile");
                setProfile(response.data.user);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                {loading && <p>Loading your dashboard...</p>}

                {error && <p className="dashboard-error">{error}</p>}

                {profile && (
                    <>
                        <h1>Welcome back, {profile.name}!</h1>
                        <p className="dashboard-subtitle">
                            Here's your academic overview.
                        </p>

                        <section className="dashboard-profile">
                            <h2>Your Academic Profile</h2>
                            <p><strong>College:</strong> {profile.college}</p>
                            <p><strong>Department:</strong> {profile.department}</p>
                            <p><strong>Semester:</strong> {profile.semester}</p>
                            <p><strong>Academic Year:</strong> {profile.academicYear}</p>
                        </section>

                        <section className="dashboard-subjects">
                            <h2>Your Subjects</h2>

                            <div className="subject-grid">
                                {profile.subjects.map((subject) => (
                                    <div className="subject-card" key={subject._id}>
                                        <p>{subject.subjectCode}</p>
                                        <h3>{subject.subjectName}</h3>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default Dashboard;
