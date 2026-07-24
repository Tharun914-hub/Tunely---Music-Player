const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    username:{
        type : String,
        required: [true,'Username is required'],
        unique: true,
        minlength: [3,'Username must be atleast 3 characters']
    },
    email:{
        type : String,
        unique: true,
        required:[true,"Email is required"],
        trim: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, 'Please use a valid email address']
    },
    password:{
        type : String,
        required: [true,"Password is required"],
        minlength: [6,'Password must be atleast 6 characters']
    },
    displayName: {
        type: String,
        trim: true,
        maxlength: [50, 'Display name cannot exceed 50 characters'],
        default: ''
    },
    avatarUrl: {
        type: String,
        trim: true,
        default: ''
    },
    bio: {
        type: String,
        trim: true,
        maxlength: [500, 'Bio cannot exceed 500 characters'],
        default: ''
    },
    favorites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'song'
    }],
    listeningHistory: [{
        song: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'song',
            required: true
        },
        playedAt: {
            type: Date,
            default: Date.now
        }
    }]
    },{timestamps: true});
    
    //When ever user saves a record then it will come to this function and if the password is modified then it will hash the new password else pass.
    UserSchema.pre('save', async function(){
        if(!this.isModified('password')) return ;

        try{
            const salt = await bcrypt.genSalt(10);
                this.password = await bcrypt.hash(this.password,salt);
            ;
        }
        catch(err){
            throw err;
        }
    });

    //Method to compare passwords 
    UserSchema.methods.comparePassword = async function (candidatePassword) {
        return await bcrypt.compare(candidatePassword, this.password);
    };

    module.exports = mongoose.model('User', UserSchema);
