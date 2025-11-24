const express = require("express");
const router = express.Router();
const bd = require("../config/bd");
const formatarData = require("../utils/formatarData");


function isAdmin(req, res, next) {
  console.log("Sessão do usuário:", req.session.user);

  if (req.session && req.session.user && req.session.user.tipo_usuario === "admin") {
    return next();
  } else {
    return res.status(403).send("Acesso negado. Somente administradores podem fazer isso.");
  }
}


router.get("/", (req, res) => {
  bd.query("SELECT * FROM noticias ORDER BY id DESC", (err, resultados) => {
    if (err) {
      console.error("Erro ao carregar notícias:", err);
      return res.status(500).send("Erro ao carregar notícias.");
    }

    resultados = resultados.map(noticia => {
      noticia.data_publicacao = formatarData(noticia.data_publicacao);
      return noticia;
    });

    console.log("Notícias encontradas:", resultados);

    const user = req.session.user || null;

    if (user && user.tipo_usuario === "admin") {
      return res.render("admin", {
        noticias: resultados,
        user
      });
    } else {
      return res.render("user", {
        noticias: resultados,
        user
      });
    }
  });
});


router.get("/criar", isAdmin, (req, res) => {
  res.render("noticias/criar", { user: req.session.user });
});


router.post("/criar", isAdmin, (req, res) => {
  const { titulo, conteudo, autor } = req.body;

  if (!titulo || !conteudo) {
    return res.send("Preencha todos os campos!");
  }

  const sql = "INSERT INTO noticias (titulo, conteudo, autor, data_publicacao) VALUES (?, ?, ?, CONVERT_TZ(NOW(), '+00:00', '-03:00'))";

  bd.query(sql, [titulo, conteudo, autor], (err) => {
    if (err) {
      console.error("Erro ao salvar notícia:", err);
      return res.status(500).send("Erro ao salvar notícia");
    }

    console.log("✅ Notícia criada com sucesso!");
    res.redirect("/noticias");
  });
});

router.get("/editar/:id", isAdmin, (req, res) => {
  const id = req.params.id;

  const query = "SELECT * FROM noticias WHERE id = ?";
  bd.query(query, [id], (err, resultados) => {
    if (err) {
      console.error("Erro ao buscar notícia:", err);
      return res.status(500).send("Erro ao buscar notícia.");
    }

    if (resultados.length === 0) {
      return res.status(404).send("Notícia não encontrada.");
    }

    res.render("noticias/editar", { noticia: resultados[0] });
  });
});

router.post("/editar/:id", isAdmin, (req, res) => {
  const { id } = req.params;
  const { titulo, conteudo, autor } = req.body;

  if (!titulo || !conteudo || !autor) {
    return res.send("Preencha todos os campos!");
  }

  const sql = "UPDATE noticias SET titulo = ?, conteudo = ?, autor = ? WHERE id = ?";
  bd.query(sql, [titulo, conteudo, autor, id], (err) => {
    if (err) {
      console.error("Erro ao atualizar notícia:", err);
      return res.status(500).send("Erro ao atualizar notícia.");
    }

    console.log("✅ Notícia atualizada com sucesso!");
    res.redirect("/noticias");
  });
});


router.get("/excluir/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM noticias WHERE id = ?";

  bd.query(sql, [id], (err) => {
    if (err) {
      console.log(err);
      return res.redirect("/noticias?deleted=0");
    }

    return res.redirect("/noticias?deleted=1");
  });
});

module.exports = router;