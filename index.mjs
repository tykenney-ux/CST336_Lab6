import express from 'express';
import mysql from 'mysql2/promise';
import 'dotenv/config'

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    next();
});

//setting up database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', (req, res) => {
    res.render('index');
});
//quote routes
app.get("/quote/new", async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName
            FROM q_authors`;
    const [authors] = await pool.query(sql);
    sql = `SELECT DISTINCT category
            FROM q_quotes`;
    const [categories] = await pool.query(sql);
    res.render("newQuote", { "authors": authors, "categories": categories, message: req.query.message });
});

app.get("/quotes", async function (req, res) {
    let sql = `SELECT *
            FROM q_quotes`;
    const [quotes] = await pool.query(sql);
    sql = `SELECT authorId, firstName, lastName
            FROM q_authors`;
    const [authors] = await pool.query(sql);

    res.render("quoteList", { "quotes": quotes, "authors": authors, message: req.query.message });
});

app.get("/quote/edit", async function (req, res) {
    let quoteId = req.query.quoteId;
    let sql = `SELECT *
            FROM q_quotes
            WHERE quoteId =  ${quoteId}`;
    const [rows] = await pool.query(sql);
    sql = `SELECT authorId, firstName, lastName
            FROM q_authors`;
    const [authors] = await pool.query(sql);
    sql = `SELECT DISTINCT category
            FROM q_quotes`;
    const [categories] = await pool.query(sql);
    res.render("editQuote", { "quoteInfo": rows, "authors": authors, "categories": categories });
});

app.get("/quote/delete", async function (req, res) {
    let quoteId = req.query.quoteId;
    let sql = `DELETE FROM q_quotes
            WHERE quoteId =  ?`;
    const [rows] = await pool.query(sql, [quoteId]);
    const message = encodeURIComponent("Quote deleted!");
    res.redirect(`/quotes?message=${message}`);
    // res.redirect("/quotes");
});

//author routes
app.get("/author/new", (req, res) => {
    res.render("newAuthor", { message: req.query.message });
});

app.get("/authors", async function (req, res) {
    let sql = `SELECT *
            FROM q_authors
            ORDER BY lastName`;
    const [rows] = await pool.query(sql);
    res.render("authorList", { "authors": rows, message: req.query.message });
});

app.get("/author/edit", async function (req, res) {


    let authorId = req.query.authorId;


    let sql = `SELECT *, 
        DATE_FORMAT(dob, '%Y-%m-%d') dobISO,
        DATE_FORMAT(dod, '%Y-%m-%d') dodISO
        FROM q_authors
        WHERE authorId =  ${authorId}`;
    const [rows] = await pool.query(sql);
    res.render("editAuthor", { "authorInfo": rows });
});

app.get("/author/delete", async function (req, res) {
    let authorId = req.query.authorId;
    let sql = `DELETE FROM q_authors
            WHERE authorId =  ?`;
    const [rows] = await pool.query(sql, [authorId]);
    const message = encodeURIComponent("Author deleted!");
    res.redirect(`/authors?message=${message}`);
    // res.redirect("/authors");
});


//app.posts
//author posts
app.post("/author/new", async function (req, res) {
    let fName = req.body.fName;
    let lName = req.body.lName;
    let birthDate = req.body.birthDate;
    let deathDate = req.body.deathDate;
    let sex = req.body.sex;
    let profession = req.body.profession;
    let country = req.body.country;
    let portraitURL = req.body.portraitURL;
    let biography = req.body.biography;
    let sql = `INSERT INTO q_authors
             (firstName, lastName, dob, dod, sex, profession, country, portrait, biography)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    let params = [fName, lName, birthDate, deathDate, sex, profession, country, portraitURL, biography];
    const [rows] = await pool.query(sql, params);
    // res.render("newAuthor",
    //     { "message": "Author added!" });
    const message = encodeURIComponent("Author added!");
    res.redirect(`/author/new?message=${message}`);
});

app.post("/author/edit", async function (req, res) {
    let sql = `UPDATE q_authors
            SET firstName = ?,
                lastName = ?,
                dob = ?,
                dod = ?,
                sex = ?,
                profession = ?,
                country = ?,
                portrait = ?,
                biography = ?
            WHERE authorId =  ?`;


    let params = [req.body.fName,
    req.body.lName, req.body.birthDate, req.body.deathDate, req.body.sex,
    req.body.profession, req.body.country, req.body.portraitURL,
    req.body.biography, req.body.authorId];
    const [rows] = await pool.query(sql, params);
    const message = encodeURIComponent("Author updated!");
    res.redirect(`/authors?message=${message}`);
    // res.redirect("/authors");
});

//quote posts
app.post("/quote/new", async function (req, res) {
    let quote = req.body.quote;
    let authorId = req.body.authorId;
    let likes = req.body.likes;
    let sql = `INSERT INTO q_quotes (quote, authorId, likes) VALUES (?, ?, ?)`;
    let params = [quote, authorId, likes];
    const [rows] = await pool.query(sql, params);
    sql = `SELECT authorId, firstName, lastName
            FROM q_authors`;
    const [authors] = await pool.query(sql);
    const message = encodeURIComponent("Quote added!");
    res.redirect(`/quote/new?message=${message}`);
    // res.render("newQuote", { "authors": authors, "message": "Quote added!" });
});

app.post("/quote/edit", async function (req, res) {
    let sql = `UPDATE q_quotes
            SET quote = ?,
                authorId = ?,
                likes = ?
            WHERE quoteId =  ?`;

    let params = [req.body.quote, req.body.authorId, req.body.likes, req.body.quoteId];
    const [rows] = await pool.query(sql, params);
    const message = encodeURIComponent("Quote updated!");
    res.redirect(`/quotes?message=${message}`);
});

// app.get('/searchByKeyword', async (req, res) => {
//     let keyword = req.query.keyword;
//     let sql = `SELECT quote, authorId, firstName, lastName
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE quote LIKE ?
//                 ORDER BY authorId`;
//     let sqlParams = [`%${keyword}%`];
//     const [rows] = await pool.query(sql, sqlParams);
//     // console.log("Search term:", searchTerm);
//     res.render('results', { quotes: rows });
//     // const searchTerm = req.query.term;
//     // try {
//     //     const [rows] = await pool.query("SELECT * FROM quotes WHERE quote LIKE ?", [`% ${ searchTerm }% `]);
//     //     res.render('results', { quotes: rows, searchTerm });
//     // } catch (err) {
//     //     console.error("Database error:", err);
//     //     res.status(500).send("Database error");
//     // }

// });

// app.get('/searchByAuthor', async (req, res) => {
//     let userAuthorId = req.query.authorId;
//     let sql = `SELECT quote, authorId, firstName, lastName
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE authorId = ?`;
//     let sqlParams = [userAuthorId];
//     const [rows] = await pool.query(sql, sqlParams);
//     res.render('results', { "quotes": rows });
// });

// app.get('/searchByCategory', async (req, res) => {
//     let userCategoryId = req.query.categoryId;
//     let sql = `SELECT quote, authorId, firstName, lastName
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE category = ?`;
//     let sqlParams = [userCategoryId];
//     const [rows] = await pool.query(sql, sqlParams);
//     res.render('results', { "quotes": rows });
// });

// app.get('/searchByLikes', async (req, res) => {
//     let like_min = req.query.like_min;
//     let like_max = req.query.like_max;
//     let sql = `SELECT quote, authorId, firstName, lastName
//                 FROM q_quotes
//                 NATURAL JOIN q_authors
//                 WHERE likes BETWEEN ? AND ?`;
//     let sqlParams = [like_min, like_max];
//     const [rows] = await pool.query(sql, sqlParams);
//     res.render('results', { "quotes": rows });
// });



// app.get('/api/author/:id', async (req, res) => {
//     let authorId = req.params.id;
//     let sql = `SELECT *
//                 FROM q_authors
//                 WHERE authorId = ?`;
//     let sqlParams = [authorId];
//     const [rows] = await pool.query(sql, sqlParams);
//     res.json(rows[0]);
// });

app.get("/dbTest", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, () => {
    console.log("Express server running")
})