let express=require('express')
let cors=require('cors')
let jwt=require('jsonwebtoken')
let bcrypt=require('bcrypt')
let app=express()
let {pool}=require('./db.js')
let Data=[]
let JWTSECRECTKEY="SANJYVIJAYQWER"


//Middleware
app.use(express.json()) 
app.use(cors())


  pool.connect()

let UserData=[{email:"sanjay@gmail.com",password:'sanjaychar'}]


function ValidationCheck(req,res,next){
     let Userdata=req.body
     if (Userdata.Name &&  Userdata.Email && Userdata.Password && Userdata.Number){
        if (Userdata.Email.endsWith("gmail.com")&& Userdata.Number.length==10){
              console.log("sucess")
              next()
        }else{
            res.send("fail email or Number is wrong")
        }
     }
}


function ValidationCheck2(req, res, next) {
    let Userdata = req.body;

    if (Userdata.Email) {
        if (!Userdata.Email.endsWith("@gmail.com")) {
            return res.status(400).send("Invalid Gmail format");
        }
    }

    if (Userdata.Number) {
        if (String(Userdata.Number).length !== 10) {
            return res.status(400).send("Number must be 10 digits");
        }
    }

    next();
}

let Logincheck=(req,res,next)=>{
       let {email,password}=req.body
       if (email && password){
            if (email.endsWith("@gmail.com")  && password.length==10){
                next()
            }else{
                res.send("check fields correctly")
            }
       }else{
         res.send("enter input fields")
       }
}

let Registervalidation3=(req,res,next)=>{
    try{
     let data= req.body
        if (data.username && data.email && data.password){
            if (data.email.endsWith("gmail.com")){
                next()
            }else{
                res.send("check email properly")
            }
        }else{
         res.send("check inputs correctly")
    }
    }catch(err){
        res.json({"error":err.message})
    }      
}


let Loginvalidation4=(req,res,next)=>{
    try{
     let data= req.body
        if ( data.email && data.password){
            if (data.email.endsWith("gmail.com")){
                next()
            }else{
                res.send("check email properly")
            }
        }else{
         res.send("check inputs correctly")
    }
    }catch(err){
        res.json({"error":err.message})
    }      
}



app.post('/register',Registervalidation3,async(req,res)=>{
    try{
        let data=req.body
        let salt=10
        let password=await bcrypt.hash(data.password,salt)
        let Response=await pool.query('INSERT INTO register (username,email,password) VALUES ($1,$2,$3) RETURNING *',[data.username,data.email,password] )
       let Response2=Response.rows
        res.json({"data fetched correctly man":Response2})
    }catch(err){
        res.json({"errorman":err.message})
    }
       
})

app.post('/logindb',Loginvalidation4,async(req,res)=>{
    try{
    let {username,email,password}=req.body
    let Response=await pool.query('select * from register where username=$1 or email=$2 ',[username,email])
    let Response2= Response.rows[0]
    let Password=await bcrypt.compare(password,Response2.password)
    payload={
        id:Response2.id,
        email:Response2.email
    }
    let Token =jwt.sign(payload,JWTSECRECTKEY)
    res.json({'Token':Token})
    }catch(err){
        res.json({"error man":err.message})
    }
    
})




//  Authentication
app.post('/login',Logincheck,(req,res)=>{
        let {email,password}=req.body
        console.log(email,password)
        let NewObj = UserData.filter((item)=> item.email==email && item.password==password)
        if (!NewObj){
            res.json({"error user Not Found":NewObj})
        }
        console.log(NewObj)
        payload={
            email:NewObj.email,
            password:NewObj.password
        }

        let token = jwt.sign(payload,JWTSECRECTKEY)
        res.json({"store":token})
})

let Authentication=(req,res,next)=>{
       let Token=req.headers.authorization
       let CheckToken=jwt.verify(Token,JWTSECRECTKEY)
    //    res.json({"token":CheckToken})
       if (CheckToken){
          req.user_id=CheckToken.id
           next()
       }else{
          res.send("Login first")
       }
}


app.get('/',async(req,res)=>{
    let Data= await pool.query('SELECT * FROM users')
      res.json({"Data":Data.rows})
})

// ValidationCheck
app.post('/senddata',Authentication
,async (req,res)=>{
      
      try{
              let data=req.body
              let User_id=req.user_id
            //  res.json({"Token":User_id})
        const queryText = 'INSERT INTO users (name, email, password, phone_number,created_by,updated_by) VALUES ($1, $2, $3, $4,$5,$6) RETURNING *';
        const values = [data.Name, data.Email, data.Password, data.Number,User_id,User_id];
        let fetchData = await pool.query(queryText, values);
        res.json({"result":fetchData.rows})

      }catch(err){
         res.json({"err":err.message})
      }
  
})

app.put('/updateman/:id',(req,res)=>{
    try{
      const idToUpdate = req.params.id
      let updateData=req.body
      let UpdatedData1=Data.find(item=>item.id==idToUpdate)
      UpdatedData1.Name=updateData.Name
      UpdatedData1.Email=updateData.Email
      res.json({"update":Data})
    }catch(err){
        res.json({"error":err})
    }
})


app.get('/getbyid/:id',async(req,res)=>{
    try{
    let Userid = req.params.id;
    let data=await pool.query('select * from users where id=$1',[Userid])
    res.json({"data":data})
}catch(err){
    res.json({"error":err.message})
}


})

// ValidationCheck2
app.patch('/patch/:id',Authentication,  async (req, res) => {
 
    try {
            let user_ID=req.user_id
           let Userid = req.params.id;
           let userdata = req.body;
        //    console.log(userdata.Email)
        let result = await pool.query('SELECT * FROM users WHERE id = $1', [Userid]);
        let person = result.rows[0];

        if (!person) {
            return res.status(404).send("User not found");
        }

        let newName = userdata.Name || person.name;
        let newEmail = userdata.Email || person.email;
        let newPassword = userdata.Password || person.password;
        let newNumber = userdata.Number || person.phone_number;


        const updateQuery = `
            UPDATE users 
            SET name = $1, email = $2, password = $3, phone_number = $4,updated_by =$5
            WHERE id = $6
            RETURNING *`;
        
        const finalResult = await pool.query(updateQuery, [newName, newEmail, newPassword, newNumber,user_ID, Userid]);

        res.json({ 
            "Message": "Updated Successfully", 
            "Data": finalResult.rows[0] 
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ "error": err.message });
    }
});



app.delete('/Delete/:id',Authentication, async (req, res) => {
    try{
    let id = req.params.id;
    let Data=await pool.query('DELETE FROM users WHERE id =$1',[id])

     res.json({
            "Message": "Updated Successfully", 
            "Data": Data.rows
        });
    }catch(err){
       res.json({"error":err.message})
    }
});


app.listen(3000,()=>{
    console.log("sanjay server is running")
})