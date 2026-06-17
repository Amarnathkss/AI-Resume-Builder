import jwt from "jsonwebtoken"

const protect = async (req, res, next) => {
    // Supports both:
    //   Authorization: <token>
    //   Authorization: Bearer <token>
    let token = req.headers.authorization

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    if (token.startsWith("Bearer ")) {
        token = token.slice("Bearer ".length)
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.userId = decoded.userId // adding the userId to the req. So we can access it from the controller functions
        next()

    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" })
    }
}

export default protect
