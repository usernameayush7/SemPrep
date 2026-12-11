
import { useCallback, useEffect, useState } from "react";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/dashboard/Sidebar";
import "./Community.css";

function Community() {
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState("general");
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState("");

    const [posts, setPosts] = useState([]);
    const [content, setContent] = useState("");

    const [loading, setLoading] = useState(true);
    const [posting, setPosting] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [expandedComments, setExpandedComments] = useState({});
    const [comments, setComments] = useState({});
    const [commentInputs, setCommentInputs] = useState({});
    const [commentLoading, setCommentLoading] = useState({});

    // Load the student's subjects.
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("/profile");
                const studentSubjects = response.data.user.subjects || [];

                setSubjects(studentSubjects);

                if (studentSubjects.length > 0) {
                    setSelectedSubject(studentSubjects[0]._id);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your student profile."
                );
            }
        };

        fetchProfile();
    }, []);

    // Fetch posts according to the selected community.
    const fetchPosts = useCallback(async () => {
        if (activeTab === "subject" && !selectedSubject) {
            setPosts([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const endpoint =
                activeTab === "general"
                    ? "/community/posts/general"
                    : `/community/posts/subject/${selectedSubject}`;

            const response = await API.get(endpoint);
            setPosts(response.data.posts || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load community posts."
            );
        } finally {
            setLoading(false);
        }
    }, [activeTab, selectedSubject]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    // Create a post.
    const handleCreatePost = async (event) => {
        event.preventDefault();

        if (!content.trim()) {
            setError("Please write something before posting.");
            return;
        }

        if (activeTab === "subject" && !selectedSubject) {
            setError("Please select a subject.");
            return;
        }

        setPosting(true);
        setError("");
        setMessage("");

        try {
            const postData = {
                content: content.trim()
            };

            if (activeTab === "subject") {
                postData.subject = selectedSubject;
            }

            await API.post("/community/posts", postData);

            setContent("");
            setMessage("Your post has been published.");

            await fetchPosts();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to publish your post."
            );
        } finally {
            setPosting(false);
        }
    };

    // Like or unlike a post.
    
const handleLike = async (postId) => {
    try {
        const response = await API.put(
            `/community/posts/${postId}/like`
        );

        const currentUserId = user?._id?.toString();

        if (!currentUserId) {
            setError("Unable to identify your account. Please log in again.");
            return;
        }

        setPosts((previousPosts) =>
            previousPosts.map((post) => {
                if (post._id !== postId) return post;

                const existingLikes = Array.isArray(post.likes)
                    ? post.likes
                    : [];

                const updatedLikes = response.data.liked
                    ? [
                        ...existingLikes.filter(
                            (id) => id?.toString() !== currentUserId
                        ),
                        currentUserId
                    ]
                    : existingLikes.filter(
                        (id) => id?.toString() !== currentUserId
                    );

                return {
                    ...post,
                    likes: updatedLikes
                };
            })
        );
    } catch (err) {
        console.error("Like error:", err);

        setError(
            err.response?.data?.message ||
            "Unable to update like."
        );
    }
};


    // Delete your own post.
    const handleDeletePost = async (postId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this post?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/community/posts/${postId}`);

            setPosts((previousPosts) =>
                previousPosts.filter((post) => post._id !== postId)
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete post."
            );
        }
    };

    // Fetch comments when the comments section is opened.
    const toggleComments = async (postId) => {
        const isExpanded = expandedComments[postId];

        setExpandedComments((previous) => ({
            ...previous,
            [postId]: !isExpanded
        }));

        if (isExpanded || comments[postId]) return;

        setCommentLoading((previous) => ({
            ...previous,
            [postId]: true
        }));

        try {
            const response = await API.get(
                `/community/posts/${postId}/comments`
            );

            setComments((previous) => ({
                ...previous,
                [postId]: response.data.comments || []
            }));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load comments."
            );
        } finally {
            setCommentLoading((previous) => ({
                ...previous,
                [postId]: false
            }));
        }
    };

    // Add a comment.
    const handleAddComment = async (event, postId) => {
        event.preventDefault();

        const commentContent = commentInputs[postId]?.trim();

        if (!commentContent) return;

        try {
            const response = await API.post(
                `/community/posts/${postId}/comments`,
                { content: commentContent }
            );

            setComments((previous) => ({
                ...previous,
                [postId]: [
                    ...(previous[postId] || []),
                    response.data.comment
                ]
            }));

            setCommentInputs((previous) => ({
                ...previous,
                [postId]: ""
            }));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add comment."
            );
        }
    };

    // Delete your own comment.
    const handleDeleteComment = async (commentId, postId) => {
        try {
            await API.delete(`/community/comments/${commentId}`);

            setComments((previous) => ({
                ...previous,
                [postId]: previous[postId].filter(
                    (comment) => comment._id !== commentId
                )
            }));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete comment."
            );
        }
    };

    const isPostLiked = (post) => {
        return (post.likes || []).some(
            (id) => id.toString() === user?._id?.toString()
        );
    };

    const isOwnPost = (post) => {
        const authorId =
            typeof post.author === "object"
                ? post.author?._id
                : post.author;

        return authorId?.toString() === user?._id?.toString();
    };

    const isOwnComment = (comment) => {
        const authorId =
            typeof comment.author === "object"
                ? comment.author?._id
                : comment.author;

        return authorId?.toString() === user?._id?.toString();
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    return (
        <div className="community-layout">
            <Sidebar />

            <main className="community-main">
                <header className="community-header">
                    <p className="community-eyebrow">
                        SEMP​​REP STUDENT PORTAL
                    </p>

                    <h1>Community</h1>

                    <p>
                        Connect with fellow students, share ideas and
                        help each other learn.
                    </p>
                </header>

                {/* Community tabs */}
                <section className="community-tabs">
                    <button
                        className={
                            activeTab === "general" ? "active" : ""
                        }
                        onClick={() => {
                            setActiveTab("general");
                            setMessage("");
                        }}
                    >
                        General Community
                    </button>

                    <button
                        className={
                            activeTab === "subject" ? "active" : ""
                        }
                        onClick={() => {
                            setActiveTab("subject");
                            setMessage("");
                        }}
                    >
                        Subject Discussions
                    </button>
                </section>

                {/* Subject selector */}
                {activeTab === "subject" && (
                    <div className="community-subject-selector">
                        <label htmlFor="community-subject">
                            Select Subject
                        </label>

                        <select
                            id="community-subject"
                            value={selectedSubject}
                            onChange={(event) =>
                                setSelectedSubject(event.target.value)
                            }
                        >
                            {subjects.map((subject) => (
                                <option
                                    key={subject._id}
                                    value={subject._id}
                                >
                                    {subject.subjectCode} - {subject.subjectName}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Create post */}
                <section className="create-post-card">
                    <h2>Create a post</h2>

                    <form onSubmit={handleCreatePost}>
                        <textarea
                            value={content}
                            onChange={(event) =>
                                setContent(event.target.value)
                            }
                            placeholder={
                                activeTab === "general"
                                    ? "What's on your mind?"
                                    : "Ask a question or start a discussion..."
                            }
                            maxLength={2000}
                            rows={4}
                        />

                        <div className="create-post-footer">
                            <span>{content.length}/2000 characters</span>

                            <button
                                type="submit"
                                disabled={posting || !content.trim()}
                            >
                                {posting ? "Publishing..." : "Publish Post"}
                            </button>
                        </div>
                    </form>
                </section>

                {message && (
                    <p className="community-success">{message}</p>
                )}

                {error && (
                    <p className="community-error">{error}</p>
                )}

                {/* Posts feed */}
                <section className="community-feed">
                    <div className="community-feed-heading">
                        <h2>
                            {activeTab === "general"
                                ? "General Discussions"
                                : "Subject Discussions"}
                        </h2>

                        <span>{posts.length} posts</span>
                    </div>

                    {loading && (
                        <p className="community-status">
                            Loading discussions...
                        </p>
                    )}

                    {!loading && posts.length === 0 && (
                        <div className="community-empty">
                            <span>✦</span>
                            <h3>No discussions yet</h3>
                            <p>
                                Be the first to start a conversation!
                            </p>
                        </div>
                    )}

                    {!loading && posts.map((post) => (
                        <article
                            className="community-post-card"
                            key={post._id}
                        >
                            <div className="post-author-row">
                                <div className="post-avatar">
                                    {post.author?.name
                                        ?.charAt(0)
                                        ?.toUpperCase() || "S"}
                                </div>

                                <div className="post-author-info">
                                    <strong>
                                        {post.author?.name || "Student"}
                                    </strong>

                                    <span>
                                        {post.author?.department || "Student"}
                                        {post.author?.semester
                                            ? ` • Semester ${post.author.semester}`
                                            : ""}
                                    </span>

                                    <small>
                                        {formatDate(post.createdAt)}
                                    </small>
                                </div>

                                {isOwnPost(post) && (
                                    <button
                                        className="delete-post-button"
                                        onClick={() =>
                                            handleDeletePost(post._id)
                                        }
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>

                            {post.subject && (
                                <div className="post-subject-tag">
                                    {post.subject.subjectCode} ·{" "}
                                    {post.subject.subjectName}
                                </div>
                            )}

                            <p className="post-content">
                                {post.content}
                            </p>

                            <div className="post-actions">
                                <button
                                    className={
                                        isPostLiked(post) ? "liked" : ""
                                    }
                                    onClick={() => handleLike(post._id)}
                                >
                                    {isPostLiked(post) ? "♥" : "♡"}{" "}
                                    {post.likes?.length || 0} Likes
                                </button>

                                <button
                                    onClick={() =>
                                        toggleComments(post._id)
                                    }
                                >
                                    💬{" "}
                                    {expandedComments[post._id]
                                        ? "Hide Comments"
                                        : "Comments"}
                                </button>
                            </div>

                            {/* Comments */}
                            {expandedComments[post._id] && (
                                <div className="post-comments">
                                    {commentLoading[post._id] && (
                                        <p>Loading comments...</p>
                                    )}

                                    {(comments[post._id] || []).map(
                                        (comment) => (
                                            <div
                                                className="community-comment"
                                                key={comment._id}
                                            >
                                                <div>
                                                    <strong>
                                                        {comment.author?.name ||
                                                            "Student"}
                                                    </strong>

                                                    <p>{comment.content}</p>

                                                    <small>
                                                        {formatDate(
                                                            comment.createdAt
                                                        )}
                                                    </small>
                                                </div>

                                                {isOwnComment(comment) && (
                                                    <button
                                                        onClick={() =>
                                                            handleDeleteComment(
                                                                comment._id,
                                                                post._id
                                                            )
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        )
                                    )}

                                    {!commentLoading[post._id] &&
                                        comments[post._id]?.length === 0 && (
                                            <p className="no-comments">
                                                No comments yet. Start the
                                                conversation!
                                            </p>
                                        )}

                                    <form
                                        className="comment-form"
                                        onSubmit={(event) =>
                                            handleAddComment(
                                                event,
                                                post._id
                                            )
                                        }
                                    >
                                        <input
                                            type="text"
                                            value={
                                                commentInputs[post._id] || ""
                                            }
                                            onChange={(event) =>
                                                setCommentInputs(
                                                    (previous) => ({
                                                        ...previous,
                                                        [post._id]:
                                                            event.target.value
                                                    })
                                                )
                                            }
                                            placeholder="Write a comment..."
                                            maxLength={1000}
                                        />

                                        <button
                                            type="submit"
                                            disabled={
                                                !commentInputs[post._id]?.trim()
                                            }
                                        >
                                            Reply
                                        </button>
                                    </form>
                                </div>
                            )}
                        </article>
                    ))}
                </section>
            </main>
        </div>
    );
}

export default Community;
