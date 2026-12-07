import express from 'express';
import mysql from 'mysql2/promise';
import 'dotenv/config'

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({ extended: true }));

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
app.get('/', async (req, res) => {
    //get all authors and categories for the dropdowns
    let sql = `SELECT authorId, firstName, lastName
                FROM q_authors
                ORDER BY lastName`;
    const [rows] = await pool.query(sql);
    //get all categories for the dropdown
    let sql2 = `SELECT DISTINCT category
                FROM q_quotes
                ORDER BY category`;
    const [rows2] = await pool.query(sql2);

    res.render('index', { "authors": rows, "categories": rows2 });
});


app.get('/searchByKeyword', async (req, res) => {
    let keyword = req.query.keyword;
    let sql = `SELECT quote, authorId, firstName, lastName
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE quote LIKE ?
                ORDER BY authorId`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    // console.log("Search term:", searchTerm);
    res.render('results', { quotes: rows });
    // const searchTerm = req.query.term;
    // try {
    //     const [rows] = await pool.query("SELECT * FROM quotes WHERE quote LIKE ?", [`% ${ searchTerm }% `]);
    //     res.render('results', { quotes: rows, searchTerm });
    // } catch (err) {
    //     console.error("Database error:", err);
    //     res.status(500).send("Database error");
    // }

});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT quote, authorId, firstName, lastName
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render('results', { "quotes": rows });
});

app.get('/searchByCategory', async (req, res) => {
    let userCategoryId = req.query.categoryId;
    let sql = `SELECT quote, authorId, firstName, lastName
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE category = ?`;
    let sqlParams = [userCategoryId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render('results', { "quotes": rows });
});

app.get('/searchByLikes', async (req, res) => {
    let like_min = req.query.like_min;
    let like_max = req.query.like_max;
    let sql = `SELECT quote, authorId, firstName, lastName
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE likes BETWEEN ? AND ?`;
    let sqlParams = [like_min, like_max];
    const [rows] = await pool.query(sql, sqlParams);
    res.render('results', { "quotes": rows });
});



app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT *
                FROM q_authors
                WHERE authorId = ?`;
    let sqlParams = [authorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.json(rows[0]);
});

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