const express = require("express")
const router = express.Router()
const userModel=require("../models/user.Model")
const jwt =require("jsonwebtoken")

router.post('/register', async (req,res)=>{

    const{username,password}=req.body
    

    const user = await userModel.create({
        username,password
    })
     const token=jwt.sign({
        id:user._id,
     },process.env.JWT_SECRET)

     res.cookie("token",token)

    res.status(201).json({
        message:"user register succesfully",
        user,
     
    })
 

})

router.post('/login',async(req,res)=>{
    const{username,password}=req.body
   
    const isUserExists=await userModel.findOne({
        username:username 
    })
    if(!isUserExists){
        return res.status(401).json({
            message:"user account not found [invaild username ] "
        })
    }

    const isPasswordValid=password==isUserExists.password
    if(!isPasswordValid){
        return res.status(401).json({
            message:"Invaild password"
        })
    }

    res.status(200).json({
        message:"user loggedIn succesfully"
    })



})


router.get('/user',async (req,res)=>{
    const {token}= req.cookies

    if(!token){
        return res.status(401).json({
            message:"unauthorized"
        })
    }


 try{   
     const decoded= jwt.verify(token,process.env.JWT_SECRET)

     const user = await userModel.findOne({
        _id:decoded.id

     }).select("-password - _v")



     res.status(200).json({
        message:"user data fetched succesfully",
        user
     })
   
    }catch(err){
        return res.status(401).json({
            message: "Unauthorized - Invalid or expired token"
        });
    }

     


})



module.exports= router
