import imagekit from "../configs/imageKit.js"
import Resume from "../models/Resume.js"
import fs from 'fs'

// controller for creating a new resume 
//POST: /api/resumes/create
export const createResume = async (req, res) => {
    try {
        const userId = req.userId
        const { title } = req.body

        // create new resume
        const newResume = await Resume.create({ userId, title })

        // return success message
        return res.status(201).json({ message: 'Resume created successfully', resume: newResume })

    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

// controller for deleting a resume
// DELETE: /api/resumes/delete
export const deleteResume = async (req, res) => {
    try {
        const userId = req.userId
        const { resumeId } = req.params

        await Resume.findByIdAndDelete({ userId, _id: resumeId })

        // return success message
        return res.status(200).json({ message: 'Resume deleted successfully' })

    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}


// get user resume by id
// GET: /api/resumes/get
export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId
        const { resumeId } = req.params

        const resume = await Resume.findOne({ userId, _id: resumeId })
        if (!resume) {
            return res.status(404).json({ message: "Resume not found" })
        }

        resume.__v = undefined // don't need mongoose internal version field
        resume.createdAt = undefined // they are not needed by the frontend
        resume.updatedAt = undefined // you want a cleaner response, you do not want to expose internal metadata

        // return success message
        return res.status(200).json({ resume })

    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

// get resume by id public
// GET: /api/resumes/public
export const getPublicResumeById = async (req, res) => {
    try {
        const { resumeId } = req.params

        const resume = await Resume.findOne({ public: true, _id: resumeId })
        console.log(resume)
        if (!resume) {
            return res.status(404).json({ message: "Resume not found" })
        }

        // return success message
        return res.status(200).json({ resume })

    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

// controller for updating a resume
// PUT: /api/resumes/update
export const updateResume = async (req, res) => {
    try {
        const userId = req.userId
        const { resumeId, resumeData, removeBackground } = req.body
        
        const image = req.file // file property will be added by multer middleware, imagekit.io is used for image storage (read doc)

        let resumeDataCopy = typeof resumeData === 'string' ? JSON.parse(resumeData) : resumeData

        if (image) {
            const imageBuffetData = fs.createReadStream(image.path)

            const response = await imagekit.files.upload({
                file: imageBuffetData,
                fileName: 'resume.png',
                folder: 'user-resumes',
                transformation: {
                    pre: 'w-300, h-300, c-maintain-ratio, fo-face, z-0.75' + (removeBackground ? `,e-bgremove` : ''), // height of the profile image (w-300, h-300) fo-face = focusing on face, z-0.75 = zooming
                }
            });
            
            resumeDataCopy.personal_info.image = response.url + `?tr=w-300,h-300,c-maintain_ratio,fo-face`
        }

        const resume = await Resume.findOneAndUpdate({ userId, _id: resumeId }, resumeDataCopy, { returnDocument: 'after' })
        
        // return success message
        return res.status(200).json({ message: "Saved successfully", resume })

    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}