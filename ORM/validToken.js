const jwt = require('jsonwebtoken');

function validarToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ mensaje: 'Token no enviado' });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error('JWT ERROR:', err.message);
      return res.status(403).json({
        mensaje: 'Token no válido o expirado',
        error: err.message
      });
    }

    req.usuario = decoded;
    next();
  });
}

module.exports = validarToken;
