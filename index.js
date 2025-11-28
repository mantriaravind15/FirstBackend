const express = require("express");
const app = express();
const mysql = require("mysql2");
const cors=require("cors")
const bcrypt=require("bcrypt")
const jwt=require("jsonwebtoken")

app.use(cors())


app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Ar@vind15@",
    database: "Nxtrendz"
});

db.connect((error) => {
    if (error) {
        return console.log("DB connection error:", error);
    }
    console.log("DB Connected Successfully");
});

app.get("/", (req, res) => {
    res.send("Hello, Welcome To Text Program");
});

// app.get("/users", (req, res) => {
//     const usersQuery = `SELECT * FROM Users`; // Ensure table name is correct

//     db.query(usersQuery, (err, result) => {
//         if (err) {
//             console.error(err);
//             return res.status(500).json({ error: "Internal Server Error" });
//         }
//         res.status(200).json(result);
//     });
// });

app.delete("/users/:id",(req,res)=>{
    const {id}=req.params
    const deleteRow=`DELETE FROM Users WHERE id=${id}`
    db.query(deleteRow,(err,result)=>{
        if(err){
            return res.send("error occured")
        }
        res.send("Row Deleted Successfully",result)
    })
})

app.post("/register", async(req, res) => {
    const { username, password,email,is_active} = req.body;
    const hashedPassword=await bcrypt.hash(password,10)
    const addUser = `INSERT INTO Users (username, password,email,is_active) VALUES (?, ?,?,?)`;
    
    db.query(addUser, [username, hashedPassword,email,is_active], (err, result) => {
        if (err) {
      console.error("DB ERROR:", err); // log full error
      return res.status(500).json({ error: err.message }); // see error in Postman
    }
    res.status(201).json({ message: "User created successfully" });
    });
});

app.post("/login",(req,res)=>{
    const{username,password}=req.body

    const getUser=`SELECT * FROM Users WHERE username='${username}'`
    db.query(getUser,async (err,result)=>{
        if(err){
            return res.json({error_msg:"user doesnot exist"})
        }
        if (result.length===0){
            return res.json({error_msg:"user does exist"})
        }
        const user=result[0]
        const compared=await bcrypt.compare(password,user.password)
       if (!compared){
        return res.json({error_msg:"Invalid Password"},)

       }
       const payload={username:user.username}
       const secret_token="ARAVIND_SECRECT_TOKEN";
       const token=jwt.sign(payload,secret_token)
       res.json({jwt_token:token})
       res.status(200)
    })

})


const authenticationToken=(req,res,next)=>{
    const authHeader=req.headers["authorization"]
    let jwtToken
    if(authHeader!==undefined){
        jwtToken=authHeader.split(" ")[1]
    }
    if (jwtToken===undefined){
        res.json({message:"invalid user"})
    }
    else{
        jwt.verify(jwtToken,"ARAVIND_SECRECT_TOKEN",(err,result)=>{
            if(err){
                return res.json({message:"Invalid Jwt_toke"})
            }
              next()
  

        })
      
    }

}


app.get("/books",authenticationToken,(req,res)=>{

const getBooksData=`SELECT * FROM Books`
          db.query(getBooksData,(err,result)=>{
            if(err){
                return res.json({message:"Error Occured"})
            }
            res.json(result)
        })

    
})



app.get("/users/:id", (req, res) => {
    const { id } = req.params;

    let sql = `SELECT * FROM Users WHERE id=${id}`;

    db.query(sql, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Internal server error" });
        }
        res.json(result);
    });
});


app.get("/users", (req, res) => {
    let { ORDER_BY = "ASC" } = req.query;

    // Only allow ASC or DESC
    ORDER_BY = ORDER_BY.toUpperCase() === "DESC" ? "DESC" : "ASC";

    const query = `SELECT * FROM Users ORDER BY username ${ORDER_BY}`;

    db.query(query, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json("Internal Server Error");
        }
        res.json(result);
    });
});






app.listen(3004, () => {
    console.log("Server running at http://localhost:3004");
});
