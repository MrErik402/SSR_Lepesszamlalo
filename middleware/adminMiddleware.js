const ensureAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    res.status(403).render('index', { error: 'Nincs jogosultságod ehhez az oldalhoz!' });
};

module.exports = ensureAdmin;

