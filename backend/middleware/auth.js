const jwt = require('jsonwebtoken');

module.exports = function(req,res,next){
    const token = req.header('Authorization');

    if(!token){
        return res.status(401).json({message: 'No token, Authorization denied'});
    }

    //Verify token
    try{
        const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
        const decoded = jwt.verify(actualToken,process.env.JWT_SECRET);

        req.user = decoded;
        next();
    }
    catch(err){
        res.status(401).json({message: 'Token is not valid'});
    }
}