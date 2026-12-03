const jwt = require('jsonwebtoken');

exports.verifyToken = (req , res , next) => {
    // 1. Look for the "Authorization" header sent by the frontend
    const authHeader = req.header('Authorization');

    if(!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message : 'Access Denied : NO TOKEN PROVIDED.' });
    }

    // 2. Strip away the word "Bearer " to get the raw token string
    const token = authHeader.split(' ')[1];

    try {
        // 3. Mathematically verify the token hasn't been forged or expired
        const verified = jwt.verify(token , process.env.JWT_SECRET);

        // 4. Attach the decoded payload (id, role) to the request object
        req.user = verified

        // 5. Let the user pass through to the actual route
        next();

    } catch(error) {
        res.status(403).json({ message: 'Invalid or expired token.' });
    }
}

exports.verifyAdmin = (req , res , next) => {
    // verifyToken must run BEFORE this, so req.user already exists!
    if(req.user && req.user.role === 'admin') {
        next(); // They are an admin, let them through
    } else {
        res.status(403).json({ message : "Access Denied : Admin Privileges required. "});
    }
};