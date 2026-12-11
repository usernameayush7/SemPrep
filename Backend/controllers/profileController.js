
import User from "../models/User.js";

// Get logged-in student's profile
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate("subjects")
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            profile: user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
