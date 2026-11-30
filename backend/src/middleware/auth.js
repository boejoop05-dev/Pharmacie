const jwt = require("jsonwebtoken");

function requireAdmin(req, res, next) {
  const entete = req.headers.authorization || "";
  const token = entete.startsWith("Bearer ") ? entete.slice(7) : null;

  if (!token) {
    return res.status(401).json({ erreur: "Authentification requise." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = payload;
    next();
  } catch (e) {
    return res.status(401).json({ erreur: "Session invalide ou expirée, reconnecte-toi." });
  }
}

module.exports = { requireAdmin };
