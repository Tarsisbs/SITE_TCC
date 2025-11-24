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
    const sql = "SELECT * FROM fluxo_caixa ORDER BY data_movimento DESC";

    bd.query(sql, (err, resultados) => {
        if (err) throw err;

        const movimentos = resultados.map(mov => ({
            ...mov,
            data_formatada: formatarData(mov.data_movimento)
        }));

        res.render("financeiro/index", { 
            movimentos,
            user: req.session.user
        });
    });
});

router.get("/criar", isAdmin, (req, res) => {
    res.render("financeiro/criar");
});

router.post("/criar", isAdmin, (req, res) => {
    const { data_movimento, tipo, valor, descricao } = req.body;

    const sql = "INSERT INTO fluxo_caixa (data_movimento, tipo, valor, descricao) VALUES (?, ?, ?, ?)";
    bd.query(sql, [data_movimento, tipo, valor, descricao], (err) => {
        if (err) throw err;
        res.redirect("/financeiro");
    });
});

router.get("/editar/:id", isAdmin, (req, res) => {
    const sql = "SELECT * FROM fluxo_caixa WHERE id = ?";

    bd.query(sql, [req.params.id], (err, results) => {
        if (err) throw err;

        const movimento = results[0];
        movimento.data_input = movimento.data_movimento.toISOString().split("T")[0];

        res.render("financeiro/editar", { movimento });
    });
});

router.post("/editar/:id", isAdmin, (req, res) => {
    const { data_movimento, tipo, valor, descricao } = req.body;

    const sql = `
        UPDATE fluxo_caixa 
        SET data_movimento=?, tipo=?, valor=?, descricao=? 
        WHERE id=?`;

    bd.query(sql, [data_movimento, tipo, valor, descricao, req.params.id], (err) => {
        if (err) throw err;
        res.redirect("/financeiro");
    });
});

router.get("/excluir/:id", isAdmin, (req, res) => {
    const id = req.params.id;
    const sql = "DELETE FROM fluxo_caixa WHERE id = ?";

    bd.query(sql, [id], (err) => {
        if (err) return res.redirect("/financeiro?deleted=0");
        return res.redirect("/financeiro?deleted=1");
    });
});

module.exports = router;