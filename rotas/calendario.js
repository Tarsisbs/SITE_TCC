const express = require("express");
const router = express.Router();
const bd = require("../config/bd");
const formatarData = require("../utils/formatarData");

function isAdmin(req, res, next) {
    if (req.session && req.session.user && req.session.user.tipo_usuario === "admin") {
        return next();
    }
    return res.status(403).send("Acesso negado.");
}

router.get("/", (req, res) => {
    const sql = "SELECT * FROM calendario ORDER BY data ASC, horario ASC";

    bd.query(sql, (err, resultados) => {
        if (err) throw err;

        const eventos = resultados.map(ev => ({
            ...ev,
            data_formatada: formatarData(ev.data)
        }));

        res.render("calendario/index", { 
            eventos,
            user: req.session.user
        });
    });
});

router.get("/criar", isAdmin, (req, res) => {
    res.render("calendario/criar");
});

router.post("/criar", isAdmin, (req, res) => {
    const { data, horario, nome, tipo } = req.body;

    const sql = "INSERT INTO calendario (data, horario, nome, tipo) VALUES (?, ?, ?, ?)";

    bd.query(sql, [data, horario, nome, tipo], () => {
        res.redirect("/calendario");
    });
});

router.get("/editar/:id", isAdmin, (req, res) => {
    const id = req.params.id;

    const sql = "SELECT * FROM calendario WHERE id = ?";
    bd.query(sql, [id], (err, resultados) => {
        if (err) throw err;

        const evento = resultados[0];
        evento.data_input = evento.data.toISOString().split("T")[0];

        res.render("calendario/editar", { evento });
    });
});

router.post("/editar/:id", isAdmin, (req, res) => {
    const { data, horario, nome, tipo } = req.body;

    const sql = "UPDATE calendario SET data=?, horario=?, nome=?, tipo=? WHERE id=?";

    bd.query(sql, [data, horario, nome, tipo, req.params.id], () => {
        res.redirect("/calendario");
    });
});

router.get("/excluir/:id", isAdmin, (req, res) => {
    const sql = "DELETE FROM calendario WHERE id = ?";

    bd.query(sql, [req.params.id], (err) => {
        if (err) return res.redirect("/calendario?deleted=0");

        return res.redirect("/calendario?deleted=1");
    });
});

module.exports = router;