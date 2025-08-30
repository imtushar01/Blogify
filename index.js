const express = require('express');
const path = require('path');
const userRoute = require('./routes/user')
const blogRoute = require('./routes/blog')
const mongoose = require('mongoose');
const session = require("express-session");
const cookieParser = require('cookie-parser');
const {checkForAuthenticationCookie} = require('./middlewares/authentication');
const Blog = require("./models/blog");

const app = express();

app.use(session({
    secret: "supersecretkey",  // keep this hidden
    resave: false,
    saveUninitialized: true
}));

mongoose
  .connect('mongodb://127.0.0.1:27017/blogify')
  .then(() => console.log("MongoDB Connected"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"))
app.use(express.static(path.resolve("./public")));

app.set("view engine", 'ejs');
app.set('views', path.resolve('./views'));

app.get("/", async (req, res) => {
    const allBlogs = await Blog.find({});
    res.render("home", {
        user: req.user,
        blogs: allBlogs,
    });
});  

app.use('/user', userRoute);
app.use('/blog', blogRoute);

app.listen(8000, ()=>{
    console.log(`Server up! at port: 8000` );
})