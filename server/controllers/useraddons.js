const userM = require('../database/user');
const actdb = require('../useractivity/db');
const addProject = async (req, res) => {
    const { id, title, description, livedemo, github, tech_stack } = req.body;
    if (!title || !description || !github || !tech_stack) { return res.json({ success: false, message: "projects are with empty fields " }) }
    try {
        const currentUser = await userM.findById(req.userId);
         const existinguser = await actdb.findOne({userId:req.userId});
        if (!currentUser) {
            return res.status(404).json({ success: false, message: "user not found" });
        }
        if (id) 
        {
            const project = currentUser.projects.find((p) => p._id.equals(id))
           
            if (!project) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found"
                });
            }

              if(!existinguser){
              
               return res.json({success:false , message:"useractivity not found"});
            }
            existinguser.activity.push({
                type:"PROJECT_UPDATED"
            })
          
            await existinguser.save();
            
            project.title = title;
            project.description = description;
            project.livedemo = livedemo;
            project.github = github;
            project.tech_stack = tech_stack;
            
        }
        else {
            
            const project = currentUser.projects.some((p) => p._id.toString() !== id && p.title.toLowerCase() === title.toLowerCase())
            if (project) {
                return res.json({ success: false, message: "project with same title already exists" });
            }
            const newuser = new actdb({userId:req.userId ,activity:[{type: "PROJECT_ADDED"}]});
                await newuser.save();
            currentUser.projects.push({
                title,
                description,
                livedemo,
                github,
                tech_stack
            });
        }

        await currentUser.save();
        return res.json({ success: true, message: "project added" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: error.message });
    }

}
const getProject = async (req, res) => {
    try {
        const currentUser = await userM.findById(req.userId).select('projects');
        if (!currentUser) {
            return res.status(404).json({ success: false, message: "user not found" });
        }

        return res.json({ success: true, projects: currentUser.projects ,totalprojects:currentUser.projects.length});
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "unable to get projects" });
    }
}
const getProjectById = async (req, res) => {
    const id = req.params.id;
    try {
        const currentUser = await userM.findById(req.userId).select('projects');
        if (!currentUser) {
            return res.status(404).json({ success: false, message: "user not found" });
        }
        const project = currentUser.projects.find((p) => p._id.equals(id))
        if (!project) {
            return res.json({ success: false, message: "project not found" });
        }
        return res.json({ success: true, projects: project });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "unable to get projects" });
    }
}

const deleteProject = async (req, res) => {
    const id = req.params.id;
    try {
        const userProject = await userM.findById(req.userId);
        if (!userProject) {
            return res.json({ success: false, message: "user not found" });
        }
        const project = userProject.projects.find((p) => p._id.equals(id));
        if (!project) {
            return res.json({ success: false, message: "project not found" });
        }
        await project.deleteOne();
        await userProject.save();
        return res.json({ success: true });
    } catch (error) {
        console.log(error);
    }

}
const addToResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.body;
        const user = await userM.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        const project = user.projects.id(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }
        if (user.resume.some(projectId => projectId.equals(id))) {
            return res.status(400).json({
                success: false,
                message: "Project already added to resume"
            });
        }
        if (user.resume.length >= 3) {
            return res.status(400).json({
                success: false,
                message: "You can add a maximum of 3 projects"
            });
        }

        user.resume.push(project._id);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Project added to resume successfully"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
const getResume = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await userM.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const selectedProjects = user.projects.filter(project =>
            user.resume.some(id => id.equals(project._id))
        );

        return res.status(200).json({
    success: true,

    profile: {
        username: user.username,
        email: user.email,
        github: user.github,
        linkedin: user.linkedin,
        leetcode: user.leetcode
    },

    resume: selectedProjects
});
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
const deleteResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        const user = await userM.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isAdded = user.resume.some(projectId => projectId.equals(id));

        if (!isAdded) {
            return res.status(404).json({
                success: false,
                message: "Project is not present in resume"
            });
        }

        user.resume = user.resume.filter(
            projectId => !projectId.equals(id)
        );

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Project removed from resume",
            selectedProjects: user.resume
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const checkProfileCompletion = async (req, res) => {
    try {
        res.set("Cache-Control", "no-store");
        const user = await userM.findById(req.userId)
            .select("username email github linkedin leetcode");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const requiredFields = ["username", "email"];

        const optionalFields = ["github", "linkedin", "leetcode"];

        const missingRequired = requiredFields.filter(
            field => !user[field]?.trim()
        );

        const missingOptional = optionalFields.filter(
            field => !user[field]?.trim()
        );

        const isComplete =
            missingRequired.length === 0 &&
            missingOptional.length === 0;

        return res.status(200).json({
            success: true,
            isComplete,
            missingRequired,
            missingOptional,
            missingFields: [...missingRequired, ...missingOptional],
            profile: {
            github: user.github || "",
            linkedin: user.linkedin || "",
            leetcode: user.leetcode || ""
             }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to check profile completion"
        });
    }
};
const updateProfile = async (req, res) => {
    try {
        const { github, linkedin, leetcode } = req.body;

        const user = await userM.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.github = github?.trim() || "";
        user.linkedin = linkedin?.trim() || "";
        user.leetcode = leetcode?.trim() || "";

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile"
        });
    }
};
module.exports = { addProject, getProject, getProjectById, deleteProject ,addToResume,deleteResume,getResume,checkProfileCompletion,updateProfile}