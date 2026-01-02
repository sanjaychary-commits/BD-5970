import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import './Register.css'
function Register(){
    const navigate=useNavigate()
   let [Form,setForm]=useState({
     username:'',
     email:'',
     password:''
   })

   let register=async(e)=>{
    console.log(Form)
        e.preventDefault();
        try{
        let Response= await fetch('http://localhost:3000/register',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify(Form)
        })

   
        let Response2 =await Response.json()
        // console.log(Response.rows[0])
        navigate('/Login')

        }catch(err){
            console.log(err.message)
        }
       

   }
    return(
        <div className="login-container">
        <form className="login-form">
        <label>Username</label>
        <input type='text' onChange={(e)=>setForm({...Form,username:e.target.value})}></input>
        <label>Email</label>
        <input type='text' onChange={(e)=>setForm({...Form,email:e.target.value})}></input>
        <label>Password</label>
        <input type='text' onChange={(e)=>setForm({...Form,password:e.target.value})}></input>
        {/* <buttom onClick={()=>register()}>Submit</buttom> */}
        <button onClick={(e)=>register(e)}>Submit</button>
       </form>
       </div>
    )
}

export default Register