const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // Obtener el token del header (Ejemplo: "Bearer h123...")
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1]; // Extract token after "Bearer"

    if (!token) {
        return res.status(401).json({ message: 'No hay token, autorización denegada' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'yavoy_super_secret_jwt_key_2024');
        req.user = decoded; // { id, username }
        next();
    } catch (err) {
        res.status(401).json({ message: 'El token no es válido' });
    }
};

module.exports = authMiddleware;
