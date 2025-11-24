const express = require('express');
const session = require('express-session');
const hbs = require("hbs");
const exphbs = require("express-handlebars");
const helpers = require("handlebars-helpers")();
const path = require('path');
const bd = require("./config/bd");
const crypto = require('crypto');
const formatarData = require("./utils/formatarData");
const noticiasRoutes = require("./rotas/noticias");
const fluxoCaixa = require("./rotas/financeiro");
const calendario = require("./rotas/calendario");

const app = express();

app.use(session({
  name: 'sessao_gremio',
  secret: 'tata1234tata',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 2
  }
}));

hbs.registerPartials(__dirname + "/views/parciais");

helpers.ifEquals = function (a, b, opts) {
  return a == b ? opts.fn(this) : opts.inverse(this);
};

app.engine("hbs", exphbs.engine({
  extname: ".hbs",
  helpers: helpers,
  defaultLayout: false
}));
app.set("view engine", "hbs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'assets')));

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');
app.get('/login', (req, res) => {
    res.render('login', { error: null });
});


app.post('/register', (req, res) => {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
        return res.render('login', { error: 'Preencha todos os campos do registro.' });
    }

    const hash = crypto.createHash('sha256').update(senha).digest('hex');

    bd.query('SELECT id FROM usuarios WHERE email = ?', [email], (err, results) => {
        if (err) {
            console.log(err);
            return res.render('login', { error: 'Erro no banco de dados.' });
        }
        if (results.length > 0) {
            return res.render('login', { error: 'Email já cadastrado.' });
        }

        bd.query(
            'INSERT INTO usuarios (nome, email, senha_hash, tipo_usuario) VALUES (?, ?, ?, ?)',
            [nome, email, hash, 'usuario'],
            (err2) => {
                if (err2) {
                    console.log(err2);
                    return res.render('login', { error: 'Erro ao registrar usuário.' });
                }
                return res.redirect('/login');
            }
        );
    });
});


app.post('/login', (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.render('login', { error: 'Preencha todos os campos de login.' });
    }

    const hash = crypto.createHash('sha256').update(senha).digest('hex');

    bd.query('SELECT id, nome, senha_hash, tipo_usuario FROM usuarios WHERE email = ?', [email], (err, results) => {
        if (err) {
            console.log(err);
            return res.render('login', { error: 'Erro no banco de dados.' });
        }

        if (results.length === 0) {
            return res.render('login', { error: 'Usuário não encontrado.' });
        }

        const user = results[0];

        if (user.senha_hash !== hash) {
            return res.render('login', { error: 'Senha incorreta.' });
        }

        req.session.regenerate((err) => {
            if (err) {
                console.error(err);
                return res.render('login', { error: 'Erro ao iniciar sessão.' });
            }

            req.session.user = {
                id: user.id,
                nome: user.nome,
                tipo_usuario: user.tipo_usuario.trim().toLowerCase()
            };

            req.session.save((err) => {
                if (err) {
                    console.error(err);
                    return res.render('login', { error: 'Erro ao salvar sessão.' });
                }

                return res.redirect("/");
            });
        });
    });
});


app.get("/", (req, res) => {
    const user = req.session.user;

    if (!user) {
        return res.redirect("/login");
    }

    bd.query("SELECT * FROM noticias ORDER BY data_publicacao DESC", (err, results) => {
        if (err) throw err;

        results = results.map(noticia => {
            noticia.data_publicacao = formatarData(noticia.data_publicacao);
            return noticia;
        });

        if (user.tipo_usuario === "admin") {
            return res.render("admin", { noticias: results, user });
        } else {
            return res.render("user", { noticias: results, user });
        }
    });
});


app.get('/user', (req, res) => {
    res.render('user', { nome: 'Usuário' });
});

app.get('/admin', (req, res) => {
    res.render('admin', { nome: 'Administrador' });
});


app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.log(err);
            return res.redirect('/');
        }
        res.clearCookie('sessao_gremio');
        res.redirect('/login');
    });
});


app.use("/noticias", noticiasRoutes);


app.use("/financeiro", fluxoCaixa);


app.use("/calendario", calendario);

app.get("/sobre", (req, res) => {
  res.render("sobre/index");
});


app.listen(3000, () => {
    console.log('Server funcionando na porta 3000');
});

module.exports = app;